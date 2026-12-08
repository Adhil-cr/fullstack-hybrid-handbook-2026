/* =========================================================================
   Full-Stack Hybrid Engineering Handbook (2026) — Core Interactive App
   ========================================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'hybrid_handbook_2026_v3';
  const LEGACY_STORAGE_KEY = 'hybrid_handbook_2026_v2';

  const { TOPIC_TAGS, PHASES, LESSONS, FLOW_STAGES, FLOW_SCENARIOS } = window.HANDBOOK_DATA;
  const GoogleSync = window.GoogleCloudSync;

  /* =======================================================================
     1. STATE MANAGEMENT & LOCALSTORAGE (WITH V2 MIGRATION)
     ======================================================================= */
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getPreferredTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function getDefaultState() {
    return {
      mastered: {},        // { lessonId: true }
      milestones: {},      // { milestoneId: true }
      bookmarks: {},       // { lessonId: true }
      stepChecks: {},      // { "l-1:0": true }
      quizPassed: {},      // { lessonId: true }
      notes: {},           // { lessonId: "text" }
      noteUpdatedAt: {},   // { lessonId: timestamp }
      activeDates: [],     // ["YYYY-MM-DD"]
      timerSessions: 0,
      beepEnabled: true,
      theme: getPreferredTheme(),
      lastLessonId: 'l-1',
      updatedAt: Date.now()
    };
  }

  function normalizeState(parsed) {
    const def = getDefaultState();
    return {
      mastered: parsed.mastered || {},
      milestones: parsed.milestones || {},
      bookmarks: parsed.bookmarks || {},
      stepChecks: parsed.stepChecks || {},
      quizPassed: parsed.quizPassed || {},
      notes: parsed.notes || {},
      noteUpdatedAt: parsed.noteUpdatedAt || {},
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
      timerSessions: Number(parsed.timerSessions) || 0,
      beepEnabled: parsed.beepEnabled !== false,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : def.theme,
      lastLessonId: parsed.lastLessonId || 'l-1',
      updatedAt: Number(parsed.updatedAt) || Date.now()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return getDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      console.error('State load error:', err);
      return getDefaultState();
    }
  }

  let state = loadState();
  let currentView = 'curriculum';
  let searchQuery = '';
  let statusFilter = 'all';
  let activeTag = 'all';
  let activeLessonId = null;
  let activeFlowIndex = 0;
  let activeScenarioId = 'happy';
  const quizSelection = {}; // Session-only selected radio index per lesson

  function recordActivityToday() {
    const today = getTodayKey();
    if (!state.activeDates.includes(today)) {
      state.activeDates.push(today);
      state.activeDates.sort();
    }
  }

  function saveState({ skipCloud = false, recordStudy = false } = {}) {
    if (recordStudy) recordActivityToday();
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('State save error:', err);
    }
    if (!skipCloud && GoogleSync) {
      GoogleSync.scheduleSync(
        () => state,
        (merged) => applyMergedCloudState(merged)
      );
    }
  }

  function applyMergedCloudState(merged) {
    state = normalizeState(merged);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyTheme(state.theme);
    updateGlobalProgress();
    renderCurriculum();
    updateTimerDisplay();
    if (currentView === 'saved') renderSavedView();
    if (activeLessonId) openLessonReader(activeLessonId, { preserveScroll: true });
  }

  function computeStreak() {
    if (!state.activeDates.length) return 0;
    const set = new Set(state.activeDates);
    let streak = 0;
    const cursor = new Date();
    const todayKey = getTodayKey();
    if (!set.has(todayKey)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${d}`;
      if (set.has(key)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  /* =======================================================================
     2. THEME & UTILITIES
     ======================================================================= */
  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0F1117' : '#222222');
    document.querySelectorAll('.js-theme-icon').forEach((el) => {
      el.textContent = next === 'dark' ? '☀️' : '🌙';
    });
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.theme);
    saveState();
    showToast(state.theme === 'dark' ? 'Midnight Paper theme enabled' : 'Warm Paper theme enabled');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightText(text, q) {
    const safe = escapeHtml(text);
    if (!q || !q.trim()) return safe;
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="search-hit">$1</mark>');
  }

  function mapPrismLang(lang) {
    const map = {
      html: 'markup',
      css: 'css',
      javascript: 'javascript',
      jsx: 'jsx',
      python: 'python',
      sql: 'sql',
      bash: 'bash',
      dockerfile: 'docker',
      yaml: 'yaml'
    };
    return map[lang] || 'javascript';
  }

  function highlightCodeBlocks(container) {
    if (!window.Prism || !container) return;
    container.querySelectorAll('pre code[class*="language-"]').forEach((codeEl) => {
      try {
        window.Prism.highlightElement(codeEl);
      } catch {
        // Ignore fallback plain code
      }
    });
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toastText').textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-2');
    el.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('opacity-0', 'translate-y-2');
      el.classList.remove('opacity-100', 'translate-y-0');
    }, 2600);
  }

  async function copyToClipboard(text, btnEl) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (btnEl) {
        const orig = btnEl.textContent;
        btnEl.textContent = 'Copied ✓';
        btnEl.classList.add('bg-success', 'text-white');
        setTimeout(() => {
          btnEl.textContent = orig;
          btnEl.classList.remove('bg-success', 'text-white');
        }, 1600);
      }
      showToast('Copied to clipboard!');
    } catch (err) {
      console.error('Copy failed:', err);
      showToast('Select and copy manually.');
    }
  }

  function playCompletionBeep() {
    if (!state.beepEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      // Audio blocked by browser policy
    }
  }

  /* =======================================================================
     3. GOOGLE LOGIN & CLOUD SYNC UI
     ======================================================================= */
  function renderGoogleSyncUI(status) {
    const desktopCard = document.getElementById('desktopGoogleCard');
    const mobileCard = document.getElementById('mobileGoogleCard');
    const mobileBadge = document.getElementById('mobileSyncBadge');
    const mobileDot = document.getElementById('mobileGoogleDot');
    const mobileLabel = document.getElementById('mobileGoogleLabel');

    let badgeText = 'Local Only';
    let dotColor = 'bg-amber-500';
    if (status.signedIn && status.syncStatus === 'synced') {
      badgeText = 'Synced ✓';
      dotColor = 'bg-emerald-500';
    } else if (status.syncStatus === 'syncing') {
      badgeText = 'Syncing...';
      dotColor = 'bg-sky-500';
    } else if (status.syncStatus === 'reconnect' || (status.profile && !status.signedIn)) {
      badgeText = 'Reconnect';
      dotColor = 'bg-amber-500';
    } else if (status.syncStatus === 'error') {
      badgeText = 'Sync Error';
      dotColor = 'bg-red-500';
    } else if (status.syncStatus === 'offline') {
      badgeText = 'Offline';
      dotColor = 'bg-amber-500';
    }

    if (mobileBadge) mobileBadge.textContent = badgeText;
    if (mobileDot) mobileDot.className = `w-2 h-2 rounded-full ${dotColor}`;
    if (mobileLabel) mobileLabel.textContent = status.signedIn ? 'Synced' : (status.profile ? 'Reconnect' : 'Sign In');

    const buildCardHtml = () => {
      if (status.profile) {
        const avatar = status.profile.picture
          ? `<img src="${escapeHtml(status.profile.picture)}" alt="" class="w-8 h-8 rounded-full border t-border shrink-0" referrerpolicy="no-referrer" />`
          : `<div class="w-8 h-8 rounded-full t-accent border t-border flex items-center justify-center font-mono text-xs font-bold shrink-0">${escapeHtml((status.profile.name || 'G')[0].toUpperCase())}</div>`;

        return `
          <div class="flex items-center gap-2.5">
            ${avatar}
            <div class="min-w-0 flex-1">
              <p class="font-display font-bold text-xs truncate">${escapeHtml(status.profile.name)}</p>
              <p class="font-mono text-[10px] t-muted truncate">${escapeHtml(status.profile.email || badgeText)}</p>
            </div>
          </div>
          <div class="flex items-center justify-between gap-1.5 pt-1">
            <button type="button" class="js-google-action flex-1 py-1.5 px-2 rounded t-subtle border t-border font-mono text-[10px] font-bold cursor-pointer">
              ${status.signedIn ? `☁ ${badgeText}` : '↻ Reconnect Google'}
            </button>
            <button type="button" class="js-google-signout py-1.5 px-2 rounded t-surface border t-border font-mono text-[10px] font-bold cursor-pointer" title="Sign out">
              Out
            </button>
          </div>
        `;
      }

      return `
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-[10px] font-bold uppercase t-muted">Cloud Save</span>
          <span class="font-mono text-[10px] font-bold t-accent-text">${status.configured ? 'Google Ready' : 'Setup Needed'}</span>
        </div>
        <button type="button" class="js-google-action w-full py-2 px-3 rounded-lg t-accent border-2 t-border t-shadow-sm t-btn-press font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
          <span>G</span><span>Sign in with Google</span>
        </button>
        <button type="button" class="js-google-setup w-full text-center font-mono text-[10px] t-muted hover:underline cursor-pointer">
          ${status.configured ? 'Change OAuth Client ID' : 'Configure Google Client ID'}
        </button>
      `;
    };

    const html = buildCardHtml();
    if (desktopCard) desktopCard.innerHTML = html;
    if (mobileCard) mobileCard.innerHTML = html;
  }

  async function handleGoogleAction() {
    if (!GoogleSync) return;
    const status = GoogleSync.getStatus();
    if (!status.configured) {
      openGoogleSetupModal();
      return;
    }

    if (status.signedIn) {
      showToast('Syncing with Google Drive...');
      const merged = await GoogleSync.syncNow(state, (m) => applyMergedCloudState(m));
      if (merged) showToast('Saved & synced to Google Drive!');
      return;
    }

    try {
      showToast('Opening Google Sign-In...');
      await GoogleSync.signIn({
        prompt: status.profile ? '' : 'consent',
        localState: state,
        onSynced: (merged, profile) => {
          applyMergedCloudState(merged);
          showToast(`Signed in as ${profile.name} — synced!`);
        }
      });
    } catch (err) {
      const msg = err && err.message ? err.message : 'Sign-in cancelled';
      if (msg === 'NO_CLIENT_ID') {
        openGoogleSetupModal();
      } else if (msg === 'GIS_NOT_LOADED') {
        showToast('Google Sign-In script still loading or offline.');
      } else {
        showToast(`Google Sync: ${msg}`);
      }
    }
  }

  function openGoogleSetupModal() {
    const originEl = document.getElementById('currentOriginDisplay');
    const inputEl = document.getElementById('inputGoogleClientId');
    if (originEl) originEl.value = window.location.origin;
    if (inputEl && GoogleSync) inputEl.value = GoogleSync.getClientId();
    document.getElementById('googleSetupModal').classList.remove('hidden');
  }

  function closeGoogleSetupModal() {
    document.getElementById('googleSetupModal').classList.add('hidden');
  }

  /* =======================================================================
     4. PROGRESS & NAVIGATION RENDERING
     ======================================================================= */
  function getNextRecommendedLesson() {
    const savedLast = LESSONS.find((l) => l.id === state.lastLessonId && !state.mastered[l.id]);
    if (savedLast) return savedLast;
    return LESSONS.find((l) => !state.mastered[l.id]) || LESSONS[0];
  }

  function updateGlobalProgress() {
    const masteredCount = LESSONS.filter((l) => state.mastered[l.id]).length;
    const milestonesCount = PHASES.filter((p) => state.milestones[p.milestone.id]).length;
    const quizCount = LESSONS.filter((l) => state.quizPassed[l.id]).length;
    const totalItems = LESSONS.length + PHASES.length;
    const pct = Math.round(((masteredCount + milestonesCount) / totalItems) * 100);

    document.getElementById('sidebarPct').textContent = `${pct}%`;
    document.getElementById('sidebarBar').style.width = `${pct}%`;
    document.getElementById('sidebarLessonsCount').textContent = `${masteredCount}/${LESSONS.length} lessons`;
    document.getElementById('sidebarMilestonesCount').textContent = `${milestonesCount}/${PHASES.length} projects`;
    document.getElementById('mobilePctPill').textContent = `${pct}%`;

    document.getElementById('statMastered').textContent = `${masteredCount} / ${LESSONS.length}`;
    document.getElementById('statQuizzes').textContent = `${quizCount} / ${LESSONS.length}`;
    document.getElementById('statProjects').textContent = `${milestonesCount} / ${PHASES.length}`;
    document.getElementById('statSprints').textContent = String(state.timerSessions);

    const streak = computeStreak();
    document.getElementById('heroStreakBadge').textContent = `🔥 ${streak}d streak`;

    const nextLesson = getNextRecommendedLesson();
    const heroNextEl = document.getElementById('heroNextTitle');
    if (heroNextEl && nextLesson) {
      heroNextEl.textContent = `#${nextLesson.num} ${nextLesson.title}`;
    }

    const savedCount =
      Object.keys(state.bookmarks).length +
      Object.values(state.notes).filter((v) => v && v.trim()).length;
    document.getElementById('sidebarSavedBadge').textContent = String(savedCount);

    renderPhaseQuickJump('desktopPhaseList', false);
    renderPhaseQuickJump('mobilePhaseList', true);
  }

  function renderPhaseQuickJump(containerId, isMobile) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = PHASES.map((phase) => {
      const pLessons = LESSONS.filter((l) => l.phaseId === phase.id);
      const done = pLessons.filter((l) => state.mastered[l.id]).length;
      const pct = Math.round((done / pLessons.length) * 100);
      return `
        <button
          type="button"
          data-jump-phase="${phase.id}"
          class="js-jump-phase w-full text-left p-2.5 rounded-lg t-surface border-2 t-border transition-all cursor-pointer space-y-1.5"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[10px] font-bold t-accent-text">${phase.badge}</span>
            <span class="font-mono text-[10px] font-bold t-muted">${done}/${pLessons.length}</span>
          </div>
          <p class="font-display font-bold text-xs leading-tight truncate">${escapeHtml(phase.title)}</p>
          <div class="w-full h-1.5 t-subtle rounded-full overflow-hidden">
            <div class="h-full bg-success transition-all" style="width: ${pct}%;"></div>
          </div>
        </button>
      `;
    }).join('');

    el.querySelectorAll('.js-jump-phase').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView('curriculum');
        if (isMobile) closeMobileDrawer();
        const target = document.getElementById(btn.dataset.jumpPhase);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function switchView(viewName) {
    currentView = viewName;
    ['curriculum', 'flowlab', 'schedule', 'saved'].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
    });

    document.querySelectorAll('.js-nav-btn').forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.className = active
        ? 'js-nav-btn w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-display font-bold text-sm border-2 t-border t-accent t-shadow-sm transition-all cursor-pointer text-left'
        : 'js-nav-btn w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-display font-bold text-sm border-2 border-transparent hover:t-surface transition-all cursor-pointer text-left';
    });

    document.querySelectorAll('.js-mobile-nav').forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('t-accent', active);
    });

    if (viewName === 'saved') renderSavedView();
    if (viewName === 'flowlab') renderFlowLab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =======================================================================
     5. TOPIC TAGS & CURRICULUM RENDERING
     ======================================================================= */
  function renderTopicTags() {
    const bar = document.getElementById('topicTagsBar');
    if (!bar) return;
    bar.innerHTML = TOPIC_TAGS.map((tag) => {
      const active = tag.id === activeTag;
      return `
        <button
          type="button"
          data-tag="${escapeHtml(tag.id)}"
          class="js-topic-chip shrink-0 px-3 py-1.5 rounded-full border-2 t-border font-mono text-xs font-bold cursor-pointer transition-all ${
            active ? 't-accent t-shadow-sm' : 't-surface hover:opacity-85'
          }"
        >
          ${escapeHtml(tag.label)}
        </button>
      `;
    }).join('');
  }

  function lessonMatches(lesson, q) {
    const isMastered = Boolean(state.mastered[lesson.id]);
    if (statusFilter === 'mastered' && !isMastered) return false;
    if (statusFilter === 'pending' && isMastered) return false;
    if (activeTag !== 'all' && !(lesson.tags || []).includes(activeTag)) return false;
    if (!q) return true;
    const needle = q.toLowerCase();
    return (
      lesson.title.toLowerCase().includes(needle) ||
      lesson.mentalModel.toLowerCase().includes(needle) ||
      lesson.useCase.toLowerCase().includes(needle) ||
      lesson.code.toLowerCase().includes(needle) ||
      (lesson.takeaway || '').toLowerCase().includes(needle) ||
      (lesson.tags || []).some((t) => t.toLowerCase().includes(needle)) ||
      lesson.traps.some((t) => t.toLowerCase().includes(needle))
    );
  }

  function renderCurriculum() {
    const container = document.getElementById('curriculumContainer');
    const emptyEl = document.getElementById('curriculumEmpty');
    const noticeEl = document.getElementById('searchNotice');
    const q = searchQuery.trim();

    let totalShown = 0;

    const html = PHASES.map((phase) => {
      const phaseLessons = LESSONS.filter((l) => l.phaseId === phase.id && lessonMatches(l, q));
      if (phaseLessons.length === 0) return '';
      totalShown += phaseLessons.length;

      const allPhaseLessons = LESSONS.filter((l) => l.phaseId === phase.id);
      const doneCount = allPhaseLessons.filter((l) => state.mastered[l.id]).length;
      const mDone = Boolean(state.milestones[phase.milestone.id]);
      const isParallel = phase.id === 'phase-7';

      const cardsHtml = phaseLessons.map((lesson) => {
        const mastered = Boolean(state.mastered[lesson.id]);
        const bookmarked = Boolean(state.bookmarks[lesson.id]);
        const hasNote = Boolean(state.notes[lesson.id] && state.notes[lesson.id].trim());
        const quizDone = Boolean(state.quizPassed[lesson.id]);

        return `
          <article
            data-open-lesson="${lesson.id}"
            tabindex="0"
            role="button"
            class="js-open-lesson group t-surface border-2 ${mastered ? 'border-emerald-600' : 't-border'} rounded-xl p-4 t-shadow-sm hover:t-shadow transition-all cursor-pointer flex flex-col justify-between gap-3 print-card"
          >
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded t-subtle border t-border">
                  #${String(lesson.num).padStart(2, '0')} • ${lesson.time}
                </span>
                <div class="flex items-center gap-1.5">
                  ${bookmarked ? '<span title="Bookmarked" class="text-xs">🔖</span>' : ''}
                  ${hasNote ? '<span title="Has personal notes" class="text-xs">📝</span>' : ''}
                  ${quizDone ? '<span title="Quiz passed" class="text-xs">🎯</span>' : ''}
                  ${
                    mastered
                      ? '<span class="px-2 py-0.5 rounded border t-success-tint font-mono text-[10px] font-bold">MASTERED ✓</span>'
                      : `<span class="px-2 py-0.5 rounded t-page border t-border font-mono text-[10px] font-semibold t-muted">${lesson.level}</span>`
                  }
                </div>
              </div>
              <h3 class="font-display font-bold text-base leading-snug group-hover:t-accent-text transition-colors">
                ${highlightText(lesson.title, q)}
              </h3>
              <p class="text-xs t-muted line-clamp-2 leading-relaxed">
                ${highlightText(lesson.takeaway || lesson.mentalModel, q)}
              </p>
            </div>

            <div class="flex items-center justify-between pt-2 border-t t-border-soft font-mono text-[11px] font-bold">
              <span class="t-accent-text group-hover:underline">Open Lesson &amp; Quiz →</span>
              <span class="t-muted uppercase">${lesson.codeLang}</span>
            </div>
          </article>
        `;
      }).join('');

      const checklistHtml = (phase.milestone.checklist || []).map((item) => `
        <li class="text-xs t-muted flex items-start gap-1.5">
          <span class="t-accent-text font-bold">•</span>
          <span>${escapeHtml(item)}</span>
        </li>
      `).join('');

      return `
        <section id="${phase.id}" class="space-y-4 scroll-mt-24">
          <div class="${isParallel ? 't-ink-panel' : 't-subtle'} border-2 t-border rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 t-shadow-sm print-card">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded font-mono text-xs font-bold ${isParallel ? 't-accent' : 't-ink-panel'}">${phase.badge}</span>
                <span class="font-mono text-xs font-semibold opacity-80">${phase.weeks}</span>
              </div>
              <h2 class="font-display font-bold text-xl sm:text-2xl">${escapeHtml(phase.title)}</h2>
              <p class="text-xs sm:text-sm opacity-80 max-w-2xl">${escapeHtml(phase.summary || '')}</p>
            </div>
            <div class="font-mono text-xs font-bold px-3 py-1.5 rounded-lg border-2 t-border t-surface self-start sm:self-center shrink-0">
              ${doneCount} / ${allPhaseLessons.length} Mastered
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${cardsHtml}
          </div>

          <div class="rounded-xl border-2 t-border p-4 sm:p-5 ${mDone ? 't-success-tint' : 't-surface'} t-shadow-sm print-card">
            <label class="flex items-start gap-3.5 cursor-pointer">
              <input type="checkbox" class="custom-check mt-1 js-milestone-toggle" data-milestone-id="${phase.milestone.id}" ${mDone ? 'checked' : ''} />
              <div class="space-y-1.5 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${mDone ? 't-success' : 't-accent'}">
                    ${mDone ? '✓ Project Shipped' : 'Phase Milestone Project'}
                  </span>
                  <h4 class="font-display font-bold text-base ${mDone ? 'line-through opacity-75' : ''}">
                    ${escapeHtml(phase.milestone.title)}
                  </h4>
                </div>
                <p class="text-sm t-muted leading-relaxed">${escapeHtml(phase.milestone.desc)}</p>
                ${checklistHtml ? `<ul class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1">${checklistHtml}</ul>` : ''}
              </div>
            </label>
          </div>
        </section>
      `;
    }).join('');

    container.innerHTML = html;
    emptyEl.classList.toggle('hidden', totalShown > 0);

    if (q || statusFilter !== 'all' || activeTag !== 'all') {
      noticeEl.classList.remove('hidden');
      document.getElementById('searchNoticeText').textContent = `Showing ${totalShown} of ${LESSONS.length} lessons`;
    } else {
      noticeEl.classList.add('hidden');
    }
  }

  /* =======================================================================
     6. STEP-BY-STEP LESSON READER MODAL + CHECKLIST + QUIZ + PRISM
     ======================================================================= */
  function openLessonReader(lessonId, { preserveScroll = false } = {}) {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;

    const prevScroll = preserveScroll ? document.getElementById('readerBody').scrollTop : 0;

    activeLessonId = lessonId;
    if (state.lastLessonId !== lessonId) {
      state.lastLessonId = lessonId;
      saveState();
      updateGlobalProgress();
    }

    const phase = PHASES.find((p) => p.id === lesson.phaseId);
    const idx = LESSONS.findIndex((l) => l.id === lessonId);
    const mastered = Boolean(state.mastered[lesson.id]);
    const bookmarked = Boolean(state.bookmarks[lesson.id]);
    const savedNote = state.notes[lesson.id] || '';
    const prismLang = mapPrismLang(lesson.codeLang);

    document.getElementById('readerBreadcrumb').textContent = `${phase.badge} • ${phase.title}`;
    document.getElementById('readerTitle').textContent = `#${lesson.num} ${lesson.title}`;
    document.getElementById('readerStepCounter').textContent = `Lesson ${idx + 1} / ${LESSONS.length}`;

    const bmBtn = document.getElementById('btnReaderBookmark');
    bmBtn.textContent = bookmarked ? '🔖 Saved' : '🔖 Save';
    bmBtn.className = bookmarked
      ? 'px-3 py-2 rounded-lg t-accent border-2 t-border font-mono text-xs font-bold cursor-pointer'
      : 'px-3 py-2 rounded-lg t-subtle border-2 t-border font-mono text-xs font-bold cursor-pointer';

    document.getElementById('btnPrevLesson').disabled = idx === 0;
    document.getElementById('btnNextLesson').disabled = idx === LESSONS.length - 1;

    const stepsHtml = lesson.steps.map((s, i) => {
      const stepKey = `${lesson.id}:${i}`;
      const checked = Boolean(state.stepChecks[stepKey]);
      return `
        <label class="flex items-start gap-3 p-2.5 rounded-lg t-page border t-border cursor-pointer hover:opacity-90">
          <input type="checkbox" class="custom-check mt-0.5 js-step-check" data-step-key="${stepKey}" ${checked ? 'checked' : ''} />
          <span class="text-sm sm:text-[15px] leading-relaxed ${checked ? 'line-through opacity-65' : ''}">
            <strong class="font-mono text-xs t-accent-text mr-1">${i + 1}.</strong>${escapeHtml(s)}
          </span>
        </label>
      `;
    }).join('');

    const trapsHtml = lesson.traps.map((t) => `
      <li class="text-sm leading-relaxed flex items-start gap-2">
        <span class="font-bold">⚠</span>
        <span>${escapeHtml(t)}</span>
      </li>
    `).join('');

    const linksHtml = lesson.links.map((lk) => `
      <a href="${lk.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg t-surface border-2 t-border t-shadow-sm font-mono text-xs font-bold hover:opacity-85 transition-all">
        <span>${escapeHtml(lk.label)}</span>
        <span>↗</span>
      </a>
    `).join('');

    // Quiz Rendering
    const qObj = lesson.quiz;
    const selectedIdx = quizSelection[lesson.id];
    const quizAlreadyPassed = Boolean(state.quizPassed[lesson.id]);
    let quizHtml = '';
    if (qObj) {
      const optionsHtml = qObj.options.map((opt, oIdx) => {
        let btnClass = 't-page border-2 t-border hover:opacity-90';
        if (selectedIdx !== undefined) {
          if (oIdx === qObj.correctIndex) {
            btnClass = 't-success-tint border-2';
          } else if (oIdx === selectedIdx && selectedIdx !== qObj.correctIndex) {
            btnClass = 't-danger-tint border-2';
          }
        }
        return `
          <button
            type="button"
            data-quiz-opt="${oIdx}"
            class="js-quiz-opt w-full text-left px-3.5 py-2.5 rounded-lg font-sans text-sm font-medium cursor-pointer transition-all ${btnClass}"
          >
            <span class="font-mono text-xs font-bold mr-2">${String.fromCharCode(65 + oIdx)}.</span>${escapeHtml(opt)}
          </button>
        `;
      }).join('');

      const showExplain = selectedIdx !== undefined || quizAlreadyPassed;
      const isRight = selectedIdx === qObj.correctIndex || (selectedIdx === undefined && quizAlreadyPassed);

      quizHtml = `
        <div class="t-surface border-2 t-border rounded-xl p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-mono text-xs font-bold uppercase tracking-wider t-accent-text">7. Check Your Understanding (Micro-Quiz)</h3>
            ${quizAlreadyPassed ? '<span class="px-2 py-0.5 rounded border t-success-tint font-mono text-[10px] font-bold">PASSED 🎯</span>' : ''}
          </div>
          <p class="text-sm sm:text-base font-semibold leading-relaxed">${escapeHtml(qObj.question)}</p>
          <div class="space-y-2">${optionsHtml}</div>
          ${
            showExplain
              ? `<div class="p-3 rounded-lg border text-xs sm:text-sm leading-relaxed ${isRight ? 't-success-tint' : 't-warning-tint'}">
                   <strong>${isRight ? 'Correct!' : 'Not quite —'}</strong> ${escapeHtml(qObj.explanation)}
                 </div>`
              : ''
          }
        </div>
      `;
    }

    const readerBody = document.getElementById('readerBody');
    readerBody.innerHTML = `
      <!-- Meta & Mark Mastered Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 t-surface border-2 t-border rounded-xl p-4 t-shadow-sm">
        <div class="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
          <span class="px-2.5 py-1 rounded t-subtle border t-border">⏱ ${lesson.time}</span>
          <span class="px-2.5 py-1 rounded t-page border t-border">${lesson.level}</span>
          ${(lesson.tags || []).map((t) => `<span class="px-2 py-1 rounded t-accent-tint t-accent-text">${escapeHtml(t)}</span>`).join('')}
        </div>
        <button id="btnToggleMastered" type="button" class="px-4 py-2 rounded-lg font-mono text-xs font-bold border-2 t-border t-shadow-sm t-btn-press cursor-pointer ${
          mastered ? 't-success' : 't-accent'
        }">
          ${mastered ? '✓ Mastered (Click to Undo)' : 'Mark as Mastered ✓'}
        </button>
      </div>

      <!-- TL;DR Takeaway -->
      ${
        lesson.takeaway
          ? `<div class="t-accent-tint border-2 border-tangerine rounded-xl p-4 space-y-1">
               <p class="font-mono text-[11px] font-bold uppercase t-accent-text">TL;DR Key Takeaway</p>
               <p class="text-sm font-semibold leading-relaxed">${escapeHtml(lesson.takeaway)}</p>
             </div>`
          : ''
      }

      <!-- 1. Mental Model -->
      <div class="t-surface border-2 t-border rounded-xl p-5 space-y-2">
        <h3 class="font-mono text-xs font-bold uppercase tracking-wider t-accent-text">1. Mental Model (What &amp; Why)</h3>
        <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(lesson.mentalModel)}</p>
      </div>

      <!-- 2. Real-World Production Use Case -->
      <div class="t-subtle border-2 t-border rounded-xl p-5 space-y-2">
        <h3 class="font-mono text-xs font-bold uppercase tracking-wider">2. Real-World Production Use Case</h3>
        <p class="text-sm sm:text-[15px] leading-relaxed">${escapeHtml(lesson.useCase)}</p>
      </div>

      <!-- 3. Interactive Step-by-Step Checklist -->
      <div class="t-surface border-2 t-border rounded-xl p-5 space-y-3">
        <h3 class="font-mono text-xs font-bold uppercase tracking-wider t-accent-text">3. Step-by-Step Implementation Checklist</h3>
        <div class="space-y-2">${stepsHtml}</div>
      </div>

      <!-- 4. Syntax-Highlighted Production Code Example -->
      <div class="rounded-xl overflow-hidden code-card t-shadow-sm">
        <div class="px-4 py-2.5 code-card-head flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-bold uppercase t-accent-text">${escapeHtml(lesson.codeLang)} • Production Example</span>
          <button id="btnCopyLessonCode" type="button" class="px-3 py-1 rounded bg-white/10 hover:bg-tangerine text-white font-mono text-xs font-bold transition-colors cursor-pointer">
            Copy Code
          </button>
        </div>
        <pre class="code-scroll p-4"><code class="language-${prismLang}">${escapeHtml(lesson.code)}</code></pre>
      </div>

      <!-- 5. Common Mistakes & Debugging Traps -->
      <div class="border-2 t-warning-tint rounded-xl p-5 space-y-2.5">
        <h3 class="font-mono text-xs font-bold uppercase tracking-wider">5. Common Mistakes &amp; Debugging Traps</h3>
        <ul class="space-y-2">${trapsHtml}</ul>
      </div>

      <!-- 6. 15-Min Practice Drill -->
      <div class="t-ink-panel border-2 t-border rounded-xl p-5 space-y-2">
        <h3 class="font-mono text-xs font-bold uppercase tracking-wider t-accent-text">6. 15-Min Practice Drill ("Explain It" Rule)</h3>
        <p class="text-sm sm:text-[15px] opacity-95 leading-relaxed">${escapeHtml(lesson.drill)}</p>
      </div>

      <!-- 7. Micro-Quiz -->
      ${quizHtml}

      <!-- 8. Verified Official Links -->
      <div class="space-y-2.5">
        <h3 class="font-mono text-xs font-bold uppercase tracking-wider t-muted">8. Verified Official Learning Resources</h3>
        <div class="flex flex-wrap gap-2.5">${linksHtml}</div>
      </div>

      <!-- 9. Personal Lesson Notes -->
      <div class="t-surface border-2 t-border rounded-xl p-5 space-y-2">
        <div class="flex items-center justify-between">
          <label for="readerNoteInput" class="font-mono text-xs font-bold uppercase tracking-wider">9. Personal Lesson Notes</label>
          <span id="readerNoteSaved" class="font-mono text-[11px] font-bold text-emerald-600 opacity-0 transition-opacity">Saved ✓</span>
        </div>
        <textarea id="readerNoteInput" rows="3" placeholder="Write your own mental model summary, tricky bugs hit, or GitHub commit link..." class="w-full p-3 rounded-lg t-page border-2 t-border text-sm focus:outline-none">${escapeHtml(savedNote)}</textarea>
      </div>
    `;

    highlightCodeBlocks(readerBody);

    // Bind inner actions
    document.getElementById('btnToggleMastered').addEventListener('click', () => {
      if (state.mastered[lesson.id]) {
        delete state.mastered[lesson.id];
        showToast('Marked as To Learn');
      } else {
        state.mastered[lesson.id] = true;
        showToast(`Mastered: ${lesson.title}!`);
      }
      saveState({ recordStudy: true });
      updateGlobalProgress();
      renderCurriculum();
      openLessonReader(lesson.id, { preserveScroll: true });
    });

    readerBody.querySelectorAll('.js-step-check').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.dataset.stepKey;
        if (chk.checked) {
          state.stepChecks[key] = true;
        } else {
          delete state.stepChecks[key];
        }
        saveState({ recordStudy: true });
        openLessonReader(lesson.id, { preserveScroll: true });
      });
    });

    readerBody.querySelectorAll('.js-quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.quizOpt);
        quizSelection[lesson.id] = chosen;
        if (chosen === qObj.correctIndex) {
          state.quizPassed[lesson.id] = true;
          saveState({ recordStudy: true });
          updateGlobalProgress();
          renderCurriculum();
          showToast('Quiz passed! 🎯');
        } else {
          showToast('Check the explanation below and try again.');
        }
        openLessonReader(lesson.id, { preserveScroll: true });
      });
    });

    document.getElementById('btnCopyLessonCode').addEventListener('click', (e) => {
      copyToClipboard(lesson.code, e.currentTarget);
    });

    const noteEl = document.getElementById('readerNoteInput');
    noteEl.addEventListener('input', () => {
      state.notes[lesson.id] = noteEl.value;
      state.noteUpdatedAt[lesson.id] = Date.now();
      saveState({ recordStudy: true });
      updateGlobalProgress();
      const savedBadge = document.getElementById('readerNoteSaved');
      savedBadge.classList.remove('opacity-0');
      clearTimeout(noteEl._t);
      noteEl._t = setTimeout(() => savedBadge.classList.add('opacity-0'), 1200);
    });

    document.getElementById('lessonReaderBackdrop').classList.remove('hidden');
    readerBody.scrollTop = prevScroll;
    updateReaderScrollBar();
    document.body.style.overflow = 'hidden';
  }

  function updateReaderScrollBar() {
    const body = document.getElementById('readerBody');
    const bar = document.getElementById('readerScrollBar');
    if (!body || !bar) return;
    const max = body.scrollHeight - body.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.round((body.scrollTop / max) * 100)) : 100;
    bar.style.width = `${pct}%`;
  }

  function closeLessonReader() {
    document.getElementById('lessonReaderBackdrop').classList.add('hidden');
    document.body.style.overflow = '';
    activeLessonId = null;
  }

  /* =======================================================================
     7. REQUEST FLOW LAB RENDERING (WITH SCENARIO SIMULATOR)
     ======================================================================= */
  function renderFlowLab() {
    const scenario = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) || FLOW_SCENARIOS[0];
    const badgeEl = document.getElementById('flowScenarioBadge');
    const btnsEl = document.getElementById('flowScenarioBtns');
    const traceEl = document.getElementById('flowScenarioTrace');

    if (badgeEl) {
      badgeEl.textContent = scenario.statusBadge;
      const toneClass =
        scenario.tone === 'success'
          ? 't-success-tint'
          : scenario.tone === 'danger'
          ? 't-danger-tint'
          : 't-warning-tint';
      badgeEl.className = `px-2.5 py-0.5 rounded font-mono text-[11px] font-bold border ${toneClass}`;
    }

    if (btnsEl) {
      btnsEl.innerHTML = FLOW_SCENARIOS.map((sc) => {
        const active = sc.id === scenario.id;
        return `
          <button type="button" data-scenario-id="${sc.id}" class="js-flow-scenario px-3 py-2 rounded-lg border-2 t-border font-mono text-xs font-bold cursor-pointer transition-all ${
            active ? 't-accent t-shadow-sm' : 't-surface hover:opacity-85'
          }">
            ${escapeHtml(sc.label)}
          </button>
        `;
      }).join('');

      btnsEl.querySelectorAll('.js-flow-scenario').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeScenarioId = btn.dataset.scenarioId;
          const sc = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId);
          if (sc && sc.failStage !== null) {
            activeFlowIndex = sc.failStage;
          }
          renderFlowLab();
        });
      });
    }

    if (traceEl) {
      traceEl.innerHTML = `
        <p class="font-sans text-xs sm:text-sm font-medium mb-2">${escapeHtml(scenario.summary)}</p>
        ${scenario.trace.map((line) => `<p class="t-muted leading-relaxed">› ${escapeHtml(line)}</p>`).join('')}
      `;
    }

    const grid = document.getElementById('flowStagesGrid');
    grid.innerHTML = FLOW_STAGES.map((st, idx) => {
      const active = idx === activeFlowIndex;
      const isFail = scenario.failStage === idx;
      return `
        <button
          type="button"
          data-flow-idx="${idx}"
          class="js-flow-btn text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
            active
              ? 't-accent t-border t-shadow-sm'
              : isFail
              ? 't-danger-tint border-2'
              : 't-page t-border hover:opacity-90'
          }"
        >
          <div class="flex items-center justify-between font-mono text-[11px] font-bold">
            <span>STAGE ${st.step} ${isFail ? '• STOPPED' : ''}</span>
            <span class="opacity-80">${st.tag}</span>
          </div>
          <p class="font-display font-bold text-base mt-1">${st.name}</p>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.js-flow-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFlowIndex = Number(btn.dataset.flowIdx);
        renderFlowLab();
      });
    });

    const st = FLOW_STAGES[activeFlowIndex];
    const detailEl = document.getElementById('flowStageDetail');
    detailEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 t-border-soft pb-3">
        <h3 class="font-display font-bold text-xl">Stage ${st.step}: ${st.name}</h3>
        <span class="px-2.5 py-1 rounded t-ink-panel font-mono text-xs font-bold">${st.tag}</span>
      </div>
      <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(st.what)}</p>
      <div class="rounded-xl overflow-hidden code-card">
        <div class="px-3.5 py-2 code-card-head font-mono text-[11px] font-bold t-accent-text uppercase">Exact Payload / Headers / Query</div>
        <pre class="code-scroll p-4"><code class="language-javascript">${escapeHtml(st.payload)}</code></pre>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="border-2 t-warning-tint rounded-xl p-4 space-y-1">
          <p class="font-mono text-xs font-bold uppercase">Most Common Error Here</p>
          <p class="text-sm font-semibold">${escapeHtml(st.error)}</p>
        </div>
        <div class="border-2 t-success-tint rounded-xl p-4 space-y-1">
          <p class="font-mono text-xs font-bold uppercase">Exact Step-by-Step Fix</p>
          <p class="text-sm">${escapeHtml(st.fix)}</p>
        </div>
      </div>
    `;
    highlightCodeBlocks(detailEl);
  }

  /* =======================================================================
     8. BOOKMARKS & NOTES VIEW RENDERING
     ======================================================================= */
  function renderSavedView() {
    const bmContainer = document.getElementById('bookmarksList');
    const notesContainer = document.getElementById('notesList');

    const bookmarkedLessons = LESSONS.filter((l) => state.bookmarks[l.id]);
    if (bookmarkedLessons.length === 0) {
      bmContainer.innerHTML = `<p class="text-sm t-muted col-span-full">No bookmarked lessons yet. Open any lesson and click "🔖 Save".</p>`;
    } else {
      bmContainer.innerHTML = bookmarkedLessons.map((l) => `
        <button type="button" data-open-lesson="${l.id}" class="js-open-lesson text-left p-4 rounded-xl t-page border-2 t-border t-shadow-sm cursor-pointer">
          <p class="font-mono text-[11px] font-bold t-accent-text">Lesson #${l.num} • ${l.time}</p>
          <p class="font-display font-bold text-sm mt-1">${escapeHtml(l.title)}</p>
        </button>
      `).join('');
    }

    const notedLessons = LESSONS.filter((l) => state.notes[l.id] && state.notes[l.id].trim());
    if (notedLessons.length === 0) {
      notesContainer.innerHTML = `<p class="text-sm t-muted">No personal notes saved yet. Add notes at the bottom of any lesson.</p>`;
    } else {
      notesContainer.innerHTML = notedLessons.map((l) => `
        <div class="p-4 rounded-xl t-page border-2 t-border space-y-2">
          <div class="flex items-center justify-between gap-2">
            <p class="font-display font-bold text-sm">#${l.num} ${escapeHtml(l.title)}</p>
            <button type="button" data-open-lesson="${l.id}" class="js-open-lesson font-mono text-xs font-bold t-accent-text underline cursor-pointer">Open Lesson</button>
          </div>
          <p class="text-sm opacity-90 whitespace-pre-wrap">${escapeHtml(state.notes[l.id])}</p>
        </div>
      `).join('');
    }
  }

  /* =======================================================================
     9. INTERACTIVE FOCUS TIMER
     ======================================================================= */
  const RING_CIRCUMFERENCE = 2 * Math.PI * 52;
  let timerMinutes = 25;
  let timerSecondsLeft = 25 * 60;
  let timerInterval = null;

  function populateTimerLessons() {
    const sel = document.getElementById('timerLessonSelect');
    if (!sel) return;
    sel.innerHTML = `<option value="">General Study Session</option>` +
      LESSONS.map((l) => `<option value="${l.id}">#${l.num} ${escapeHtml(l.title)}</option>`).join('');
  }

  function updateTimerDisplay() {
    const m = String(Math.floor(timerSecondsLeft / 60)).padStart(2, '0');
    const s = String(timerSecondsLeft % 60).padStart(2, '0');
    const formatted = `${m}:${s}`;

    document.getElementById('timerDisplay').textContent = formatted;
    document.getElementById('timerPresetLabel').textContent = `${timerMinutes} MIN SPRINT`;
    document.getElementById('timerSessionsCount').textContent = String(state.timerSessions);
    document.getElementById('btnToggleBeep').textContent = state.beepEnabled ? '🔊 Beep: ON' : '🔇 Beep: OFF';

    const ring = document.getElementById('timerRing');
    if (ring) {
      const total = timerMinutes * 60;
      const ratio = total > 0 ? (total - timerSecondsLeft) / total : 0;
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * ratio);
    }

    const mini = document.getElementById('sidebarTimerMini');
    if (mini) {
      mini.textContent = formatted;
      mini.classList.toggle('hidden', !timerInterval);
    }
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById('btnTimerStartPause').textContent = 'Start Focus';
    updateTimerDisplay();
  }

  function toggleTimer() {
    if (timerInterval) {
      stopTimer();
      return;
    }
    document.getElementById('btnTimerStartPause').textContent = 'Pause';
    timerInterval = setInterval(() => {
      timerSecondsLeft--;
      updateTimerDisplay();
      if (timerSecondsLeft <= 0) {
        stopTimer();
        state.timerSessions += 1;
        saveState({ recordStudy: true });
        updateGlobalProgress();
        playCompletionBeep();
        showToast('Focus session complete! Great work.');
        timerSecondsLeft = timerMinutes * 60;
        updateTimerDisplay();
      }
    }, 1000);
    updateTimerDisplay();
  }

  /* =======================================================================
     10. EXPORT / IMPORT JSON & DRAWER / MODAL HELPERS
     ======================================================================= */
  function exportProgressJson() {
    const payload = {
      app: 'Full-Stack Hybrid Engineering Handbook (2026)',
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hybrid-handbook-2026-progress.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Progress exported as JSON!');
  }

  function importProgressJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const incoming = parsed.state || parsed;
        if (!incoming || typeof incoming !== 'object') throw new Error('Invalid JSON');
        state = normalizeState(incoming);
        saveState();
        applyTheme(state.theme);
        updateGlobalProgress();
        renderCurriculum();
        updateTimerDisplay();
        if (currentView === 'saved') renderSavedView();
        showToast('Progress imported successfully!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  function closeMobileDrawer() {
    document.getElementById('mobileDrawerBackdrop').classList.add('hidden');
  }

  function openResetModal() {
    document.getElementById('resetModal').classList.remove('hidden');
  }

  function closeResetModal() {
    document.getElementById('resetModal').classList.add('hidden');
  }

  /* =======================================================================
     11. EVENT BINDINGS
     ======================================================================= */
  function handleSearchChange(val) {
    searchQuery = val;
    const dInput = document.getElementById('desktopSearchInput');
    const mInput = document.getElementById('mobileSearchInput');
    if (dInput && dInput.value !== val) dInput.value = val;
    if (mInput && mInput.value !== val) mInput.value = val;
    document.getElementById('btnClearDesktopSearch').classList.toggle('hidden', !val.trim());
    renderCurriculum();
  }

  function handleStatusFilterChange(val) {
    statusFilter = val;
    const dSel = document.getElementById('statusFilterSelect');
    const mSel = document.getElementById('mobileStatusFilter');
    if (dSel && dSel.value !== val) dSel.value = val;
    if (mSel && mSel.value !== val) mSel.value = val;
    renderCurriculum();
  }

  function bindEvents() {
    // View switchers (desktop + mobile)
    document.querySelectorAll('.js-nav-btn, .js-mobile-nav').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Theme toggles
    document.querySelectorAll('.js-theme-toggle').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    // Resume Next Lesson CTA
    document.getElementById('btnResumeNext').addEventListener('click', () => {
      const next = getNextRecommendedLesson();
      if (next) openLessonReader(next.id);
    });

    // Topic tag filter chips (delegated)
    document.getElementById('topicTagsBar').addEventListener('click', (e) => {
      const chip = e.target.closest('.js-topic-chip');
      if (!chip) return;
      activeTag = chip.dataset.tag;
      renderTopicTags();
      renderCurriculum();
    });

    // Search inputs
    document.getElementById('desktopSearchInput').addEventListener('input', (e) => {
      handleSearchChange(e.target.value);
    });
    document.getElementById('mobileSearchInput').addEventListener('input', (e) => {
      handleSearchChange(e.target.value);
    });
    document.getElementById('btnClearDesktopSearch').addEventListener('click', () => {
      handleSearchChange('');
      document.getElementById('desktopSearchInput').focus();
    });
    document.getElementById('btnMobileSearchToggle').addEventListener('click', () => {
      const wrap = document.getElementById('mobileSearchWrap');
      wrap.classList.toggle('hidden');
      if (!wrap.classList.contains('hidden')) {
        document.getElementById('mobileSearchInput').focus();
      }
    });

    // Status filter
    document.getElementById('statusFilterSelect').addEventListener('change', (e) => {
      handleStatusFilterChange(e.target.value);
    });
    document.getElementById('mobileStatusFilter').addEventListener('change', (e) => {
      handleStatusFilterChange(e.target.value);
    });

    // Reset Filters
    document.getElementById('btnResetSearchFilter').addEventListener('click', () => {
      activeTag = 'all';
      renderTopicTags();
      handleSearchChange('');
      handleStatusFilterChange('all');
    });

    // Delegated Lesson Open & Milestone Toggle
    document.addEventListener('click', (e) => {
      const openBtn = e.target.closest('.js-open-lesson');
      if (openBtn) {
        openLessonReader(openBtn.dataset.openLesson);
        return;
      }

      const googleBtn = e.target.closest('.js-google-action');
      if (googleBtn) {
        handleGoogleAction();
        return;
      }

      const setupBtn = e.target.closest('.js-google-setup');
      if (setupBtn) {
        openGoogleSetupModal();
        return;
      }

      const signoutBtn = e.target.closest('.js-google-signout');
      if (signoutBtn && GoogleSync) {
        GoogleSync.signOut();
        showToast('Signed out of Google Sync');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.closest('.js-open-lesson') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openLessonReader(e.target.closest('.js-open-lesson').dataset.openLesson);
      }
    });

    document.getElementById('curriculumContainer').addEventListener('change', (e) => {
      const chk = e.target.closest('.js-milestone-toggle');
      if (!chk) return;
      const mId = chk.dataset.milestoneId;
      if (chk.checked) {
        state.milestones[mId] = true;
        showToast('Milestone marked shipped! 🎉');
      } else {
        delete state.milestones[mId];
      }
      saveState({ recordStudy: true });
      updateGlobalProgress();
      renderCurriculum();
    });

    // Lesson Reader Controls
    document.getElementById('readerBody').addEventListener('scroll', updateReaderScrollBar);
    document.getElementById('btnCloseReader').addEventListener('click', closeLessonReader);
    document.getElementById('lessonReaderBackdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeLessonReader();
    });

    document.getElementById('btnReaderBookmark').addEventListener('click', () => {
      if (!activeLessonId) return;
      if (state.bookmarks[activeLessonId]) {
        delete state.bookmarks[activeLessonId];
        showToast('Removed bookmark');
      } else {
        state.bookmarks[activeLessonId] = true;
        showToast('Lesson bookmarked!');
      }
      saveState({ recordStudy: true });
      updateGlobalProgress();
      renderCurriculum();
      openLessonReader(activeLessonId, { preserveScroll: true });
    });

    document.getElementById('btnPrevLesson').addEventListener('click', () => {
      const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
      if (idx > 0) openLessonReader(LESSONS[idx - 1].id);
    });
    document.getElementById('btnNextLesson').addEventListener('click', () => {
      const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
      if (idx >= 0 && idx < LESSONS.length - 1) openLessonReader(LESSONS[idx + 1].id);
    });

    // Mobile Drawer
    document.getElementById('btnOpenMobileDrawer').addEventListener('click', () => {
      document.getElementById('mobileDrawerBackdrop').classList.remove('hidden');
    });
    document.getElementById('btnCloseMobileDrawer').addEventListener('click', closeMobileDrawer);
    document.getElementById('mobileDrawerBackdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeMobileDrawer();
    });

    // Export / Import / Print
    document.getElementById('btnExportJson').addEventListener('click', exportProgressJson);
    document.getElementById('btnMobileExport').addEventListener('click', exportProgressJson);
    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      importProgressJson(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('inputMobileImport').addEventListener('change', (e) => {
      importProgressJson(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('btnPrintPdf').addEventListener('click', () => window.print());
    document.getElementById('btnMobilePrint').addEventListener('click', () => window.print());

    // Timer Controls
    document.getElementById('btnTimerStartPause').addEventListener('click', toggleTimer);
    document.getElementById('btnTimerReset').addEventListener('click', () => {
      stopTimer();
      timerSecondsLeft = timerMinutes * 60;
      updateTimerDisplay();
    });
    document.getElementById('btnToggleBeep').addEventListener('click', () => {
      state.beepEnabled = !state.beepEnabled;
      saveState();
      updateTimerDisplay();
    });
    document.querySelectorAll('.js-timer-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopTimer();
        timerMinutes = Number(btn.dataset.mins);
        timerSecondsLeft = timerMinutes * 60;
        document.querySelectorAll('.js-timer-preset').forEach((b) => {
          const active = b === btn;
          b.className = active
            ? 'js-timer-preset px-3.5 py-2 rounded-lg t-accent border-2 t-border font-mono text-xs font-bold cursor-pointer'
            : 'js-timer-preset px-3.5 py-2 rounded-lg t-surface border-2 t-border font-mono text-xs font-bold cursor-pointer';
        });
        updateTimerDisplay();
      });
    });
    document.getElementById('timerBlockSelect').addEventListener('change', (e) => {
      document.getElementById('timerModeLabel').textContent = e.target.value;
    });

    // Google Sync UI Buttons
    document.getElementById('btnMobileGoogle').addEventListener('click', handleGoogleAction);
    document.getElementById('btnSavedSyncNow').addEventListener('click', handleGoogleAction);
    document.getElementById('btnCloseGoogleModal').addEventListener('click', closeGoogleSetupModal);
    document.getElementById('btnCancelGoogleModal').addEventListener('click', closeGoogleSetupModal);
    document.getElementById('btnCopyOrigin').addEventListener('click', (e) => {
      copyToClipboard(window.location.origin, e.currentTarget);
    });
    document.getElementById('btnSaveClientIdAndConnect').addEventListener('click', () => {
      const val = document.getElementById('inputGoogleClientId').value.trim();
      if (!val || !val.includes('.apps.googleusercontent.com')) {
        showToast('Enter a valid OAuth Client ID (*.apps.googleusercontent.com)');
        return;
      }
      if (GoogleSync) GoogleSync.setClientId(val);
      closeGoogleSetupModal();
      handleGoogleAction();
    });

    // Reset Modal
    document.getElementById('btnSidebarReset').addEventListener('click', openResetModal);
    document.getElementById('btnMobileReset').addEventListener('click', () => {
      closeMobileDrawer();
      openResetModal();
    });
    document.getElementById('btnCancelReset').addEventListener('click', closeResetModal);
    document.getElementById('btnCancelResetX').addEventListener('click', closeResetModal);
    document.getElementById('btnConfirmReset').addEventListener('click', () => {
      const currentTheme = state.theme;
      state = getDefaultState();
      state.theme = currentTheme;
      saveState();
      updateGlobalProgress();
      renderCurriculum();
      updateTimerDisplay();
      if (currentView === 'saved') renderSavedView();
      closeResetModal();
      showToast('All local progress cleared.');
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (e.key === 'Escape') {
        if (!document.getElementById('lessonReaderBackdrop').classList.contains('hidden')) {
          closeLessonReader();
        } else if (!document.getElementById('googleSetupModal').classList.contains('hidden')) {
          closeGoogleSetupModal();
        } else if (!document.getElementById('resetModal').classList.contains('hidden')) {
          closeResetModal();
        } else {
          closeMobileDrawer();
        }
        return;
      }

      if (inInput) return;

      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        const input = window.innerWidth >= 1024
          ? document.getElementById('desktopSearchInput')
          : document.getElementById('mobileSearchInput');
        if (window.innerWidth < 1024) {
          document.getElementById('mobileSearchWrap').classList.remove('hidden');
        }
        if (input) input.focus();
      } else if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
        toggleTheme();
      } else if (activeLessonId && e.key === 'ArrowLeft') {
        const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
        if (idx > 0) openLessonReader(LESSONS[idx - 1].id);
      } else if (activeLessonId && e.key === 'ArrowRight') {
        const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
        if (idx >= 0 && idx < LESSONS.length - 1) openLessonReader(LESSONS[idx + 1].id);
      }
    });
  }

  /* =======================================================================
     12. PWA INSTALL PROMPT, ONLINE/OFFLINE PILL & SERVICE WORKER
     ======================================================================= */
  let deferredInstallPrompt = null;

  function isRunningStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function setInstallButtonsVisible(visible) {
    const shouldShow = visible && !isRunningStandalone();
    document.querySelectorAll('.js-install-btn').forEach((btn) => {
      btn.classList.toggle('hidden', !shouldShow);
    });
  }

  function updateNetworkStatus() {
    const online = navigator.onLine !== false;
    document.querySelectorAll('.js-net-pill').forEach((pill) => {
      pill.classList.toggle('t-success-tint', online);
      pill.classList.toggle('t-warning-tint', !online);
    });
    document.querySelectorAll('.js-net-label').forEach((label) => {
      label.textContent = online ? 'Online' : 'Offline';
    });
  }

  function initPWA() {
    updateNetworkStatus();
    window.addEventListener('online', () => {
      updateNetworkStatus();
      showToast('Back online!');
      if (GoogleSync && GoogleSync.getStatus().signedIn) {
        GoogleSync.syncNow(state, (m) => applyMergedCloudState(m));
      }
    });
    window.addEventListener('offline', () => {
      updateNetworkStatus();
      showToast('Offline mode — your handbook & notes still work!');
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      setInstallButtonsVisible(true);
    });

    document.querySelectorAll('.js-install-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        try {
          deferredInstallPrompt.prompt();
          const choice = await deferredInstallPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            showToast('Installing Hybrid Handbook...');
          }
        } catch {
          // Ignore cancellation
        } finally {
          deferredInstallPrompt = null;
          setInstallButtonsVisible(false);
          closeMobileDrawer();
        }
      });
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      setInstallButtonsVisible(false);
      showToast('App installed! Launch it from your home screen.');
    });

    const isSafeHost =
      location.protocol === 'https:' ||
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1';

    if ('serviceWorker' in navigator && isSafeHost) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Ignore registration errors in restricted previews
        });
      });
    }
  }

  /* =======================================================================
     13. INITIALIZE APPLICATION
     ======================================================================= */
  applyTheme(state.theme);
  renderTopicTags();
  populateTimerLessons();
  updateGlobalProgress();
  renderCurriculum();
  renderFlowLab();
  updateTimerDisplay();
  switchView('curriculum');
  bindEvents();
  initPWA();

  if (GoogleSync) {
    GoogleSync.subscribe(renderGoogleSyncUI);
  }
})();

