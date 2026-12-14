/* =========================================================================
   Full-Stack Hybrid Engineering Handbook (2026)
   Focused Daily Habit Engine + Chunked Lesson Reader + Google Drive Sync
   ========================================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'hybrid_handbook_2026_v4';
  const LEGACY_KEYS = ['hybrid_handbook_2026_v3', 'hybrid_handbook_2026_v2'];

  const { TOPIC_TAGS, PHASES, LESSONS, FLOW_STAGES, FLOW_SCENARIOS } = window.HANDBOOK_DATA;
  const GoogleSync = window.GoogleCloudSync;

  /* =======================================================================
     1. DATE & HABIT ENGINE HELPERS ("NEVER MISS TWICE")
     ======================================================================= */
  function toDateKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(key, delta) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + delta);
    return toDateKey(dt);
  }

  function getTodayKey() {
    return toDateKey(new Date());
  }

  /**
   * Computes Never-Miss-Twice streak & Grace Shield status.
   * Rule:
   * - 1 missed day activates a Grace Shield without resetting the streak.
   * - Only 2 consecutive missed days reset the streak to 0.
   * - Days before habitStartDate are never penalized.
   */
  function computeHabitStats(habitLog, startDateKey, todayKey) {
    const log = habitLog || {};
    const start = startDateKey || todayKey;
    const todayDone = Boolean(log[todayKey]);

    // Walk backward to compute current active streak
    let currentStreak = 0;
    let consecutiveMisses = 0;
    let graceActiveToday = false;
    let graceShieldsInStreak = 0;

    let cursor = todayKey;
    if (!todayDone) {
      // Today is still in progress: check yesterday first
      const yesterday = addDays(todayKey, -1);
      if (yesterday >= start) {
        if (log[yesterday]) {
          cursor = yesterday;
        } else {
          // Yesterday was missed; check day before yesterday (Never Miss Twice!)
          const twoDaysAgo = addDays(todayKey, -2);
          if (twoDaysAgo >= start && log[twoDaysAgo]) {
            graceActiveToday = true;
            graceShieldsInStreak = 1;
            consecutiveMisses = 1;
            cursor = twoDaysAgo;
          } else {
            // 2 consecutive missed days (or start day was yesterday and missed)
            cursor = null;
          }
        }
      } else {
        cursor = null;
      }
    }

    while (cursor && cursor >= start) {
      if (log[cursor]) {
        currentStreak += 1;
        consecutiveMisses = 0;
      } else {
        consecutiveMisses += 1;
        if (consecutiveMisses === 1) {
          graceShieldsInStreak += 1;
        } else {
          // 2 consecutive misses break the chain; subtract the unbridged trailing shield count
          graceShieldsInStreak = Math.max(0, graceShieldsInStreak - 1);
          break;
        }
      }
      cursor = addDays(cursor, -1);
    }

    // Compute best streak across the 66-day window + all logged dates
    let bestStreak = 0;
    let run = 0;
    let runMisses = 0;
    const spanEnd = todayKey >= start ? todayKey : start;
    let scan = start;
    while (scan <= spanEnd) {
      if (log[scan]) {
        run += 1;
        runMisses = 0;
        if (run > bestStreak) bestStreak = run;
      } else {
        runMisses += 1;
        if (runMisses >= 2) {
          run = 0;
        }
      }
      scan = addDays(scan, 1);
    }
    if (currentStreak > bestStreak) bestStreak = currentStreak;

    const values = Object.values(log);
    const fullCount = values.filter((v) => v === 'full').length;
    const sprintCount = values.filter((v) => v === 'sprint').length;

    return {
      currentStreak,
      bestStreak,
      graceActiveToday,
      graceShieldsInStreak,
      todayState: log[todayKey] || 'pending',
      fullCount,
      sprintCount,
      totalDaysDone: fullCount + sprintCount
    };
  }

  /* =======================================================================
     2. STATE MANAGEMENT & LOCALSTORAGE
     ======================================================================= */
  function getPreferredTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function getDefaultState() {
    const today = getTodayKey();
    return {
      mastered: {},
      milestones: {},
      bookmarks: {},
      stepChecks: {},
      quizPassed: {},
      notes: {},
      noteUpdatedAt: {},
      habitLog: {},              // { "YYYY-MM-DD": "full" | "sprint" }
      habitStartDate: today,
      tomorrowNote: '',
      tomorrowNoteUpdatedAt: 0,
      activeDates: [],
      timerSessions: 0,
      beepEnabled: true,
      theme: getPreferredTheme(),
      lastLessonId: 'l-1',
      updatedAt: Date.now()
    };
  }

  function normalizeState(parsed) {
    const def = getDefaultState();
    const habitLog = parsed.habitLog && typeof parsed.habitLog === 'object' ? { ...parsed.habitLog } : {};
    // Migrate legacy activeDates into sprint entries if habitLog was empty
    if (Object.keys(habitLog).length === 0 && Array.isArray(parsed.activeDates)) {
      parsed.activeDates.forEach((d) => {
        if (typeof d === 'string') habitLog[d] = 'sprint';
      });
    }

    const allDates = Object.keys(habitLog).sort();
    const inferredStart = allDates.length ? allDates[0] : def.habitStartDate;

    return {
      mastered: parsed.mastered || {},
      milestones: parsed.milestones || {},
      bookmarks: parsed.bookmarks || {},
      stepChecks: parsed.stepChecks || {},
      quizPassed: parsed.quizPassed || {},
      notes: parsed.notes || {},
      noteUpdatedAt: parsed.noteUpdatedAt || {},
      habitLog,
      habitStartDate: parsed.habitStartDate || inferredStart,
      tomorrowNote: typeof parsed.tomorrowNote === 'string' ? parsed.tomorrowNote : '',
      tomorrowNoteUpdatedAt: Number(parsed.tomorrowNoteUpdatedAt) || 0,
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : allDates,
      timerSessions: Number(parsed.timerSessions) || 0,
      beepEnabled: parsed.beepEnabled !== false,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : def.theme,
      lastLessonId: parsed.lastLessonId || 'l-1',
      updatedAt: Number(parsed.updatedAt) || Date.now()
    };
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const key of LEGACY_KEYS) {
          raw = localStorage.getItem(key);
          if (raw) break;
        }
      }
      if (!raw) return getDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      console.error('State load error:', err);
      return getDefaultState();
    }
  }

  let state = loadState();
  let currentView = 'today';
  let searchQuery = '';
  let statusFilter = 'all';
  let activeTag = 'all';
  let activeFlowIndex = 0;
  let activeScenarioId = 'happy';

  // Lesson Reader State
  let activeLessonId = null;
  let readerMode = 'full';       // 'full' | 'tired' | 'launchpad'
  let readerStep = 0;            // 0..3 in full mode
  let focusMode = false;
  const quizAnswers = {};        // { "l-1:0": selectedIdx }

  function saveState({ skipCloud = false } = {}) {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('State save error:', err);
    }
    if (!skipCloud && GoogleSync) {
      GoogleSync.scheduleSync(() => state, (merged) => applyMergedCloudState(merged));
    }
  }

  function applyMergedCloudState(merged) {
    state = normalizeState(merged);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyTheme(state.theme);
    renderAll();
    if (activeLessonId) renderReaderContent();
  }

  /* =======================================================================
     3. THEME & UTILITIES
     ======================================================================= */
  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#141414' : '#FAF3E1');
    const icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.theme);
    saveState();
    showToast(state.theme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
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
        // Fallback plain code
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
        setTimeout(() => { btnEl.textContent = orig; }, 1600);
      }
      showToast('Copied to clipboard!');
    } catch {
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
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Blocked by browser autoplay policy
    }
  }

  /* =======================================================================
     4. GOOGLE LOGIN & CLOUD SYNC UI
     ======================================================================= */
  function renderGoogleSyncUI(status) {
    const dot = document.getElementById('navGoogleDot');
    const label = document.getElementById('navGoogleLabel');
    const panel = document.getElementById('habitGooglePanel');

    let statusText = 'Google Login';
    let dotClass = 'bg-amber-500';
    if (status.signedIn && status.syncStatus === 'synced') {
      statusText = status.profile ? status.profile.name.split(' ')[0] : 'Synced';
      dotClass = 'bg-emerald-500';
    } else if (status.syncStatus === 'syncing') {
      statusText = 'Syncing...';
      dotClass = 'bg-sky-500';
    } else if (status.profile && !status.signedIn) {
      statusText = 'Reconnect';
      dotClass = 'bg-amber-500';
    } else if (status.syncStatus === 'error') {
      statusText = 'Sync Err';
      dotClass = 'bg-red-500';
    }

    if (dot) dot.className = `w-2 h-2 rounded-full ${dotClass} shrink-0`;
    if (label) label.textContent = statusText;

    if (!panel) return;

    if (status.profile) {
      const avatar = status.profile.picture
        ? `<img src="${escapeHtml(status.profile.picture)}" alt="" class="w-10 h-10 rounded border-2 nb-border shrink-0" referrerpolicy="no-referrer" />`
        : `<div class="w-10 h-10 rounded nb-cta flex items-center justify-center font-display font-bold text-sm shrink-0">${escapeHtml((status.profile.name || 'G')[0].toUpperCase())}</div>`;

      panel.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            ${avatar}
            <div class="min-w-0">
              <p class="font-display font-bold text-sm truncate">${escapeHtml(status.profile.name)}</p>
              <p class="font-mono text-xs nb-muted truncate">${escapeHtml(status.profile.email || '')}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" class="js-google-action min-h-[40px] px-3 rounded nb-cta nb-press font-mono text-xs font-bold cursor-pointer">
              ${status.signedIn ? '☁ Sync Now' : '↻ Reconnect Google'}
            </button>
            <button type="button" class="js-google-signout min-h-[40px] px-3 rounded nb-card font-mono text-xs font-bold cursor-pointer">
              Sign Out
            </button>
          </div>
        </div>
      `;
    } else {
      panel.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p class="font-display font-bold text-sm">
              ${status.configured ? 'Ready to sign in with Google' : 'Google Client ID needed for live OAuth'}
            </p>
            <p class="font-mono text-xs nb-muted mt-0.5">
              ${status.configured ? 'Click below to link your Google Drive AppData.' : 'Add your free Google Cloud Web Client ID once to enable 1-click Google Login.'}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" class="js-google-action min-h-[44px] px-4 rounded nb-cta nb-hard-sm nb-press font-mono text-xs font-bold cursor-pointer">
              G Sign in with Google
            </button>
            <button type="button" class="js-google-setup min-h-[44px] px-3 rounded nb-card font-mono text-xs font-bold cursor-pointer">
              ${status.configured ? 'Edit Client ID' : 'Setup Guide'}
            </button>
          </div>
        </div>
      `;
    }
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
      if (merged) showToast('Synced to Google Drive!');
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
        showToast('Could not load Google Sign-In script. Check connection.');
      } else {
        showToast(`Google Login: ${msg}`);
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
     5. NAVIGATION & TODAY'S MISSION RENDERING
     ======================================================================= */
  function getActiveLesson() {
    const last = LESSONS.find((l) => l.id === state.lastLessonId);
    if (last && !state.mastered[last.id]) return last;
    return LESSONS.find((l) => !state.mastered[l.id]) || last || LESSONS[0];
  }

  function switchView(viewName) {
    currentView = viewName;
    ['today', 'roadmap', 'lab', 'habit'].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
    });

    document.querySelectorAll('.js-nav-tab').forEach((btn) => {
      if (!btn.dataset.view || btn.tagName !== 'BUTTON' || !btn.closest('nav')) return;
      const active = btn.dataset.view === viewName;
      btn.className = active
        ? 'js-nav-tab px-3.5 py-2 rounded font-mono text-xs font-bold border-2 nb-cta cursor-pointer transition-colors'
        : 'js-nav-tab px-3.5 py-2 rounded font-mono text-xs font-bold border-2 nb-border nb-elevated cursor-pointer transition-colors';
    });

    document.querySelectorAll('.js-mobile-nav').forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('nb-cta', active);
      btn.classList.toggle('border-0', true);
    });

    if (viewName === 'lab') renderFlowLab();
    if (viewName === 'habit') renderHabitView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderTodayView() {
    const todayKey = getTodayKey();
    const stats = computeHabitStats(state.habitLog, state.habitStartDate, todayKey);
    const activeLesson = getActiveLesson();
    const phase = PHASES.find((p) => p.id === activeLesson.phaseId);
    const masteredCount = LESSONS.filter((l) => state.mastered[l.id]).length;

    document.getElementById('navStreakPill').textContent = `🔥 ${stats.currentStreak}d`;
    document.getElementById('todayDateLabel').textContent = todayKey;

    const shieldEl = document.getElementById('todayShieldBanner');
    if (stats.graceActiveToday) {
      shieldEl.className = 'px-2.5 py-1 rounded font-mono text-[11px] font-bold nb-warning-tint';
      shieldEl.textContent = `🛡️ Grace Shield Active — Complete today to keep ${stats.currentStreak}d streak`;
    } else if (stats.currentStreak > 0) {
      shieldEl.className = 'px-2.5 py-1 rounded font-mono text-[11px] font-bold nb-success-tint';
      shieldEl.textContent = `🔥 ${stats.currentStreak}-Day Streak • Never Miss Twice`;
    } else {
      shieldEl.className = 'px-2.5 py-1 rounded font-mono text-[11px] font-bold nb-elevated';
      shieldEl.textContent = '🛡️ Never Miss Twice Ready';
    }

    const bcText = document.getElementById('todayBreadcrumbText');
    bcText.textContent = state.tomorrowNote && state.tomorrowNote.trim()
      ? state.tomorrowNote.trim()
      : 'No breadcrumb saved yet — finish today’s session to leave yourself a 1-line starting cue.';

    document.getElementById('todayPhaseBadge').textContent = `${phase.badge} • ${phase.weeks}`;
    document.getElementById('todayLessonMeta').textContent = `Lesson #${String(activeLesson.num).padStart(2, '0')} • ${activeLesson.time} • ${activeLesson.level}`;
    document.getElementById('todayLessonTitle').textContent = activeLesson.title;
    document.getElementById('todayLessonTakeaway').textContent = activeLesson.takeaway || activeLesson.mentalModel;

    document.getElementById('todayStatMastered').textContent = `${masteredCount} / ${LESSONS.length}`;
    document.getElementById('todayStatHabitDays').textContent = `${stats.totalDaysDone} / 66`;
    document.getElementById('todayStatTodayState').textContent =
      stats.todayState === 'full'
        ? 'Full Done ✓'
        : stats.todayState === 'sprint'
        ? 'Sprint Done ⚡'
        : 'Pending';
  }

  /* =======================================================================
     6. ROADMAP VIEW (35 LESSONS)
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
          class="js-topic-chip min-h-[38px] shrink-0 px-3 py-1.5 rounded border-2 font-mono text-xs font-bold cursor-pointer ${
            active ? 'nb-cta' : 'nb-elevated'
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
    if (statusFilter === 'bookmarked' && !state.bookmarks[lesson.id]) return false;
    if (activeTag !== 'all' && !(lesson.tags || []).includes(activeTag)) return false;
    if (!q) return true;
    const needle = q.toLowerCase();
    return (
      lesson.title.toLowerCase().includes(needle) ||
      lesson.mentalModel.toLowerCase().includes(needle) ||
      lesson.useCase.toLowerCase().includes(needle) ||
      lesson.code.toLowerCase().includes(needle) ||
      (lesson.takeaway || '').toLowerCase().includes(needle) ||
      lesson.traps.some((t) => t.toLowerCase().includes(needle))
    );
  }

  function renderRoadmap() {
    const container = document.getElementById('curriculumContainer');
    const emptyEl = document.getElementById('curriculumEmpty');
    const noticeEl = document.getElementById('searchNotice');
    const q = searchQuery.trim();
    const masteredTotal = LESSONS.filter((l) => state.mastered[l.id]).length;
    document.getElementById('roadmapProgressPill').textContent = `${masteredTotal} / ${LESSONS.length} Mastered`;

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
        const quizDone = Boolean(state.quizPassed[lesson.id]);
        const isActive = state.lastLessonId === lesson.id;

        return `
          <article
            data-open-lesson="${lesson.id}"
            tabindex="0"
            role="button"
            class="js-open-lesson nb-elevated rounded-md p-4 nb-press cursor-pointer flex flex-col justify-between gap-3 ${mastered ? 'border-emerald-600' : ''}"
          >
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded nb-card">
                  #${String(lesson.num).padStart(2, '0')} • ${lesson.time}
                </span>
                <div class="flex items-center gap-1.5 font-mono text-[10px] font-bold">
                  ${isActive ? '<span class="px-1.5 py-0.5 rounded nb-cta">ACTIVE</span>' : ''}
                  ${bookmarked ? '<span>🔖</span>' : ''}
                  ${quizDone ? '<span>🎯</span>' : ''}
                  ${
                    mastered
                      ? '<span class="px-2 py-0.5 rounded nb-success-tint">DONE ✓</span>'
                      : `<span class="px-2 py-0.5 rounded nb-page border nb-border nb-muted">${lesson.level}</span>`
                  }
                </div>
              </div>
              <h3 class="font-display font-bold text-base leading-snug">
                ${highlightText(lesson.title, q)}
              </h3>
              <p class="text-xs nb-muted line-clamp-2 leading-relaxed">
                ${highlightText(lesson.takeaway || lesson.mentalModel, q)}
              </p>
            </div>

            <div class="flex items-center justify-between pt-2 border-t-2 nb-border-soft font-mono text-[11px] font-bold">
              <span class="nb-accent-text">Open 4-Step Lesson →</span>
              <span class="nb-muted uppercase">${lesson.codeLang}</span>
            </div>
          </article>
        `;
      }).join('');

      return `
        <section id="${phase.id}" class="space-y-3">
          <div class="${isParallel ? 'nb-ink-panel' : 'nb-card'} rounded-md px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded font-mono text-[11px] font-bold ${isParallel ? 'nb-cta' : 'nb-ink-panel'}">${phase.badge}</span>
                <span class="font-mono text-xs font-bold opacity-80">${phase.weeks}</span>
              </div>
              <h3 class="font-display font-bold text-lg sm:text-xl mt-1">${escapeHtml(phase.title)}</h3>
            </div>
            <span class="font-mono text-xs font-bold px-2.5 py-1 rounded nb-elevated self-start sm:self-center">
              ${doneCount} / ${allPhaseLessons.length} Mastered
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${cardsHtml}
          </div>

          <div class="rounded-md p-4 ${mDone ? 'nb-success-tint' : 'nb-card'}">
            <label class="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" class="custom-check mt-0.5 js-milestone-toggle" data-milestone-id="${phase.milestone.id}" ${mDone ? 'checked' : ''} />
              <div class="space-y-1 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${mDone ? 'bg-emerald-700 text-white' : 'nb-cta'}">
                    ${mDone ? '✓ Shipped' : 'Phase Milestone'}
                  </span>
                  <h4 class="font-display font-bold text-sm sm:text-base ${mDone ? 'line-through opacity-75' : ''}">
                    ${escapeHtml(phase.milestone.title)}
                  </h4>
                </div>
                <p class="text-xs sm:text-sm nb-muted">${escapeHtml(phase.milestone.desc)}</p>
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
     7. CHUNKED LESSON READER + TIRED 10-MIN MODE + 2-MIN LAUNCHPAD + TIMER
     ======================================================================= */
  let readerTimerMinutes = 25;
  let readerTimerSeconds = 25 * 60;
  let readerTimerInterval = null;

  function updateReaderTimerUI() {
    const m = String(Math.floor(readerTimerSeconds / 60)).padStart(2, '0');
    const s = String(readerTimerSeconds % 60).padStart(2, '0');
    document.getElementById('readerTimerClock').textContent = `${m}:${s}`;
    document.getElementById('btnReaderTimerToggle').textContent = readerTimerInterval ? 'Pause' : 'Start';
  }

  function stopReaderTimer() {
    clearInterval(readerTimerInterval);
    readerTimerInterval = null;
    updateReaderTimerUI();
  }

  function startReaderTimer(minutes) {
    stopReaderTimer();
    if (typeof minutes === 'number') {
      readerTimerMinutes = minutes;
      readerTimerSeconds = minutes * 60;
      const presetSel = document.getElementById('readerTimerPreset');
      if (presetSel) presetSel.value = String(minutes);
    }
    readerTimerInterval = setInterval(() => {
      readerTimerSeconds--;
      updateReaderTimerUI();
      if (readerTimerSeconds <= 0) {
        stopReaderTimer();
        state.timerSessions += 1;
        saveState();
        playCompletionBeep();
        showToast('Focus timer finished! Wrap up or take a 5m break.');
        readerTimerSeconds = readerTimerMinutes * 60;
        updateReaderTimerUI();
      }
    }, 1000);
    updateReaderTimerUI();
  }

  function openLessonReader(lessonId, mode = 'full') {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;

    activeLessonId = lessonId;
    readerMode = mode; // 'full' | 'tired' | 'launchpad'
    readerStep = 0;

    if (state.lastLessonId !== lessonId) {
      state.lastLessonId = lessonId;
      saveState();
      renderTodayView();
      renderRoadmap();
    }

    document.getElementById('lessonReaderBackdrop').classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Auto-start Pomodoro bar based on mode
    if (mode === 'launchpad') {
      startReaderTimer(2);
    } else if (mode === 'tired') {
      startReaderTimer(10);
    } else {
      startReaderTimer(25);
    }

    renderReaderContent();
  }

  function closeLessonReader() {
    stopReaderTimer();
    focusMode = false;
    document.getElementById('lessonReaderBackdrop').classList.remove('reader-focus-active');
    document.getElementById('lessonReaderBackdrop').classList.add('hidden');
    document.body.style.overflow = '';
    activeLessonId = null;
  }

  function renderQuizBlock(lesson) {
    const quizzes = lesson.quizzes || (lesson.quiz ? [lesson.quiz] : []);
    return quizzes.map((qObj, qIdx) => {
      const answerKey = `${lesson.id}:${qIdx}`;
      const chosen = quizAnswers[answerKey];
      const optionsHtml = qObj.options.map((opt, oIdx) => {
        let cls = 'nb-elevated hover:opacity-90';
        if (chosen !== undefined) {
          if (oIdx === qObj.correctIndex) cls = 'nb-success-tint';
          else if (oIdx === chosen && chosen !== qObj.correctIndex) cls = 'nb-danger-tint';
        }
        return `
          <button
            type="button"
            data-q-idx="${qIdx}"
            data-o-idx="${oIdx}"
            class="js-quiz-option w-full min-h-[46px] text-left px-3.5 py-2.5 rounded border-2 nb-border font-sans text-sm font-medium cursor-pointer ${cls}"
          >
            <span class="font-mono text-xs font-bold mr-2">${String.fromCharCode(65 + oIdx)}.</span>${escapeHtml(opt)}
          </button>
        `;
      }).join('');

      const answered = chosen !== undefined;
      const isRight = chosen === qObj.correctIndex;

      return `
        <div class="nb-card rounded-md p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-bold uppercase nb-accent-text">Question ${qIdx + 1} of ${quizzes.length}</span>
            ${answered && isRight ? '<span class="px-2 py-0.5 rounded nb-success-tint font-mono text-[10px] font-bold">CORRECT ✓</span>' : ''}
          </div>
          <p class="font-display font-bold text-base leading-snug">${escapeHtml(qObj.question)}</p>
          <div class="space-y-2">${optionsHtml}</div>
          ${
            answered
              ? `<div class="p-3 rounded text-xs sm:text-sm leading-relaxed ${isRight ? 'nb-success-tint' : 'nb-warning-tint'}">
                   <strong>${isRight ? 'Nice!' : 'Check why:'}</strong> ${escapeHtml(qObj.explanation)}
                 </div>`
              : ''
          }
        </div>
      `;
    }).join('');
  }

  function renderReaderContent() {
    const lesson = LESSONS.find((l) => l.id === activeLessonId);
    if (!lesson) return;

    const phase = PHASES.find((p) => p.id === lesson.phaseId);
    const bookmarked = Boolean(state.bookmarks[lesson.id]);
    const prismLang = mapPrismLang(lesson.codeLang);

    document.getElementById('readerBreadcrumb').textContent = `${phase.badge} • Lesson #${lesson.num} • ${lesson.time}`;
    document.getElementById('readerTitle').textContent = lesson.title;

    const bmBtn = document.getElementById('btnReaderBookmark');
    bmBtn.textContent = bookmarked ? '🔖 Saved' : '🔖';
    bmBtn.className = bookmarked
      ? 'min-h-[40px] px-2.5 rounded nb-cta font-mono text-xs font-bold cursor-pointer focus-dim'
      : 'min-h-[40px] px-2.5 rounded nb-card font-mono text-xs font-bold cursor-pointer focus-dim';

    const btnFull = document.getElementById('btnModeFull');
    const btnTired = document.getElementById('btnModeTired');
    btnFull.className = readerMode !== 'tired'
      ? 'px-2.5 py-1 rounded font-mono text-[11px] font-bold border-2 nb-cta cursor-pointer'
      : 'px-2.5 py-1 rounded font-mono text-[11px] font-bold border-2 nb-border nb-elevated cursor-pointer';
    btnTired.className = readerMode === 'tired'
      ? 'px-2.5 py-1 rounded font-mono text-[11px] font-bold border-2 nb-cta cursor-pointer'
      : 'px-2.5 py-1 rounded font-mono text-[11px] font-bold border-2 nb-border nb-elevated cursor-pointer';

    const focusBtn = document.getElementById('btnFocusMode');
    focusBtn.className = focusMode
      ? 'min-h-[40px] px-2.5 rounded nb-cta font-mono text-xs font-bold cursor-pointer'
      : 'min-h-[40px] px-2.5 rounded nb-elevated font-mono text-xs font-bold cursor-pointer';

    const cardWrap = document.getElementById('readerCardWrap');
    const prevBtn = document.getElementById('btnChunkPrev');
    const nextBtn = document.getElementById('btnChunkNext');
    const stepLabel = document.getElementById('readerStepLabel');
    const stepPct = document.getElementById('readerStepPct');
    const progressBar = document.getElementById('readerProgressBar');

    if (readerMode === 'tired') {
      // TIRED / 10-MIN MODE: Key Takeaways + 2-Question Micro Quiz
      stepLabel.textContent = 'Tired / 10-Min Mode • Key Takeaways + 2-Question Quiz';
      stepPct.textContent = '10m Sprint';
      progressBar.style.width = '100%';

      cardWrap.innerHTML = `
        <div class="nb-accent-tint rounded-md p-4 sm:p-5 space-y-2">
          <p class="font-mono text-xs font-bold uppercase nb-accent-text">TL;DR Key Takeaway</p>
          <p class="text-base sm:text-lg font-display font-bold leading-snug">${escapeHtml(lesson.takeaway || lesson.mentalModel)}</p>
        </div>
        <div class="nb-card rounded-md p-4 sm:p-5 space-y-2">
          <p class="font-mono text-xs font-bold uppercase nb-muted">Core Mental Model</p>
          <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(lesson.mentalModel)}</p>
        </div>
        <div class="space-y-3">
          <p class="font-mono text-xs font-bold uppercase nb-muted">Tap-to-Check Micro Quiz (2 Questions)</p>
          ${renderQuizBlock(lesson)}
        </div>
      `;

      prevBtn.disabled = false;
      prevBtn.textContent = 'Switch to Full 4 Steps';
      nextBtn.textContent = 'Finish 10-Min Sprint ✓';
    } else if (readerMode === 'launchpad') {
      // 2-MIN LAUNCHPAD: Card 1 only, zero pressure
      stepLabel.textContent = '2-Min Launchpad • Just Start Card 1';
      stepPct.textContent = 'Step 1';
      progressBar.style.width = '25%';

      cardWrap.innerHTML = renderStepCard(lesson, 0, prismLang);

      prevBtn.disabled = false;
      prevBtn.textContent = 'Finish 2m Launchpad';
      nextBtn.textContent = 'Keep Going → Visual / Lab';
    } else {
      // FULL 4-STEP CHUNKED READER
      const stepNames = ['Concept', 'Visual / Lab', 'Code Block', '2-Question Micro Quiz'];
      const pct = Math.round(((readerStep + 1) / 4) * 100);
      stepLabel.textContent = `Step ${readerStep + 1} of 4 • ${stepNames[readerStep]}`;
      stepPct.textContent = `${pct}%`;
      progressBar.style.width = `${pct}%`;

      cardWrap.innerHTML = renderStepCard(lesson, readerStep, prismLang);

      prevBtn.disabled = readerStep === 0;
      prevBtn.textContent = '← Previous Step';
      nextBtn.textContent = readerStep < 3 ? `Next: ${stepNames[readerStep + 1]} →` : 'Complete Full Session ✓';
    }

    highlightCodeBlocks(cardWrap);
    bindReaderCardEvents(lesson);
    document.getElementById('readerBody').scrollTop = 0;
  }

  function renderStepCard(lesson, stepIdx, prismLang) {
    if (stepIdx === 0) {
      // STEP 1: CONCEPT
      const stepsHtml = lesson.steps.map((s, i) => {
        const key = `${lesson.id}:${i}`;
        const checked = Boolean(state.stepChecks[key]);
        return `
          <label class="flex items-start gap-3 p-3 rounded nb-elevated cursor-pointer">
            <input type="checkbox" class="custom-check mt-0.5 js-step-check" data-step-key="${key}" ${checked ? 'checked' : ''} />
            <span class="text-sm leading-relaxed ${checked ? 'line-through opacity-60' : ''}">
              <strong class="font-mono text-xs nb-accent-text mr-1">${i + 1}.</strong>${escapeHtml(s)}
            </span>
          </label>
        `;
      }).join('');

      return `
        <div class="nb-accent-tint rounded-md p-4 sm:p-5 space-y-1.5">
          <p class="font-mono text-[11px] font-bold uppercase nb-accent-text">Key Takeaway</p>
          <p class="font-display font-bold text-base sm:text-lg leading-snug">${escapeHtml(lesson.takeaway || lesson.mentalModel)}</p>
        </div>

        <div class="nb-card rounded-md p-4 sm:p-5 space-y-2">
          <h3 class="font-mono text-xs font-bold uppercase nb-accent-text">Mental Model</h3>
          <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(lesson.mentalModel)}</p>
        </div>

        <div class="nb-elevated rounded-md p-4 sm:p-5 space-y-2">
          <h3 class="font-mono text-xs font-bold uppercase nb-muted">Real-World Production Use Case</h3>
          <p class="text-sm leading-relaxed">${escapeHtml(lesson.useCase)}</p>
        </div>

        <div class="nb-card rounded-md p-4 sm:p-5 space-y-2.5">
          <h3 class="font-mono text-xs font-bold uppercase nb-muted">Action Checklist</h3>
          <div class="space-y-2">${stepsHtml}</div>
        </div>
      `;
    }

    if (stepIdx === 1) {
      // STEP 2: VISUAL / LAB + TRAPS + DRILL
      const trapsHtml = lesson.traps.map((t) => `
        <li class="text-sm leading-relaxed flex items-start gap-2">
          <span class="font-bold">⚠</span>
          <span>${escapeHtml(t)}</span>
        </li>
      `).join('');

      const linksHtml = lesson.links.map((lk) => `
        <a href="${lk.url}" target="_blank" rel="noopener noreferrer" class="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded nb-elevated nb-press font-mono text-xs font-bold">
          <span>${escapeHtml(lk.label)}</span><span>↗</span>
        </a>
      `).join('');

      return `
        <div class="code-card rounded-md overflow-hidden">
          <div class="px-4 py-2.5 code-card-head flex items-center justify-between">
            <span class="font-mono text-xs font-bold uppercase nb-accent-text">Architecture Visual</span>
            <button type="button" id="btnOpenLabFromReader" class="px-2.5 py-1 rounded nb-cta font-mono text-[11px] font-bold cursor-pointer">
              Open Flow Lab ⚡
            </button>
          </div>
          <pre class="code-scroll p-4 font-mono text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">${escapeHtml(lesson.visual || lesson.useCase)}</pre>
        </div>

        <div class="nb-warning-tint rounded-md p-4 sm:p-5 space-y-2">
          <h3 class="font-mono text-xs font-bold uppercase">Common Debugging Traps</h3>
          <ul class="space-y-2">${trapsHtml}</ul>
        </div>

        <div class="nb-ink-panel rounded-md p-4 sm:p-5 space-y-2">
          <h3 class="font-mono text-xs font-bold uppercase nb-accent-text">15-Min Hands-On Drill</h3>
          <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(lesson.drill)}</p>
        </div>

        <div class="flex flex-wrap gap-2">${linksHtml}</div>
      `;
    }

    if (stepIdx === 2) {
      // STEP 3: CODE BLOCK + COPY + PERSONAL NOTE
      const savedNote = state.notes[lesson.id] || '';
      return `
        <div class="code-card rounded-md overflow-hidden">
          <div class="px-4 py-2.5 code-card-head flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-bold uppercase nb-accent-text">${escapeHtml(lesson.codeLang)} • Production Code</span>
            <button id="btnCopyLessonCode" type="button" class="min-h-[36px] px-3 py-1 rounded nb-cta font-mono text-xs font-bold cursor-pointer">
              Copy Code
            </button>
          </div>
          <pre class="code-scroll p-4"><code class="language-${prismLang}">${escapeHtml(lesson.code)}</code></pre>
        </div>

        <div class="nb-card rounded-md p-4 sm:p-5 space-y-2">
          <div class="flex items-center justify-between">
            <label for="readerNoteInput" class="font-mono text-xs font-bold uppercase">Personal Note (Auto-Saved)</label>
            <span id="readerNoteSaved" class="font-mono text-[11px] font-bold text-emerald-600 opacity-0 transition-opacity">Saved ✓</span>
          </div>
          <textarea id="readerNoteInput" rows="3" placeholder="Jot down a bug you hit or your own mental model..." class="w-full p-3 rounded nb-elevated text-sm focus:outline-none">${escapeHtml(savedNote)}</textarea>
        </div>
      `;
    }

    // STEP 4: 2-QUESTION MICRO QUIZ
    return `
      <div class="space-y-3">
        <div class="nb-elevated rounded p-3.5 flex items-center justify-between gap-2">
          <p class="font-mono text-xs font-bold uppercase nb-muted">2-Question Tap-to-Check Micro Quiz</p>
          <span class="font-mono text-xs font-bold nb-accent-text">${state.quizPassed[lesson.id] ? 'Quiz Passed 🎯' : 'Tap an option'}</span>
        </div>
        ${renderQuizBlock(lesson)}
      </div>
    `;
  }

  function bindReaderCardEvents(lesson) {
    const wrap = document.getElementById('readerCardWrap');

    wrap.querySelectorAll('.js-step-check').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.dataset.stepKey;
        if (chk.checked) state.stepChecks[key] = true;
        else delete state.stepChecks[key];
        saveState();
        renderReaderContent();
      });
    });

    const copyBtn = document.getElementById('btnCopyLessonCode');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyToClipboard(lesson.code, copyBtn));
    }

    const labBtn = document.getElementById('btnOpenLabFromReader');
    if (labBtn) {
      labBtn.addEventListener('click', () => {
        closeLessonReader();
        switchView('lab');
      });
    }

    const noteEl = document.getElementById('readerNoteInput');
    if (noteEl) {
      noteEl.addEventListener('input', () => {
        state.notes[lesson.id] = noteEl.value;
        state.noteUpdatedAt[lesson.id] = Date.now();
        saveState();
        const badge = document.getElementById('readerNoteSaved');
        if (badge) {
          badge.classList.remove('opacity-0');
          clearTimeout(noteEl._t);
          noteEl._t = setTimeout(() => badge.classList.add('opacity-0'), 1100);
        }
      });
    }

    wrap.querySelectorAll('.js-quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.qIdx);
        const oIdx = Number(btn.dataset.oIdx);
        quizAnswers[`${lesson.id}:${qIdx}`] = oIdx;

        const quizzes = lesson.quizzes || [lesson.quiz];
        const allCorrect = quizzes.every((q, idx) => quizAnswers[`${lesson.id}:${idx}`] === q.correctIndex);
        if (allCorrect) {
          state.quizPassed[lesson.id] = true;
          saveState();
          showToast('Both questions right! 🎯');
        }
        renderReaderContent();
      });
    });
  }

  function completeActiveSession(sessionType) {
    const lesson = LESSONS.find((l) => l.id === activeLessonId);
    if (!lesson) return;

    const todayKey = getTodayKey();
    const existing = state.habitLog[todayKey];
    if (sessionType === 'full' || !existing) {
      state.habitLog[todayKey] = sessionType;
    }
    if (!state.activeDates.includes(todayKey)) {
      state.activeDates.push(todayKey);
      state.activeDates.sort();
    }

    // Mark lesson mastered on Full Session (or if quiz passed in Sprint)
    if (sessionType === 'full') {
      state.mastered[lesson.id] = true;
      const idx = LESSONS.findIndex((l) => l.id === lesson.id);
      if (idx >= 0 && idx < LESSONS.length - 1) {
        state.lastLessonId = LESSONS[idx + 1].id;
      }
    }

    saveState();
    closeLessonReader();
    renderAll();

    // Trigger 1-line Tomorrow Breadcrumb modal
    openTomorrowModal(sessionType);
  }

  /* =======================================================================
     8. "WHERE SHOULD TOMORROW START?" MODAL
     ======================================================================= */
  function openTomorrowModal(sessionType) {
    const badge = document.getElementById('tomorrowModalBadge');
    if (sessionType === 'full') {
      badge.textContent = 'Full Session Logged ✓';
    } else if (sessionType === 'sprint') {
      badge.textContent = '10-Min Sprint Logged ⚡';
    } else {
      badge.textContent = 'Update Breadcrumb';
    }
    document.getElementById('inputTomorrowNote').value = state.tomorrowNote || '';
    document.getElementById('tomorrowModal').classList.remove('hidden');
    setTimeout(() => document.getElementById('inputTomorrowNote').focus(), 50);
  }

  function closeTomorrowModal() {
    document.getElementById('tomorrowModal').classList.add('hidden');
  }

  /* =======================================================================
     9. REQUEST FLOW LAB VIEW
     ======================================================================= */
  function renderFlowLab() {
    const scenario = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId) || FLOW_SCENARIOS[0];
    const badgeEl = document.getElementById('flowScenarioBadge');
    const btnsEl = document.getElementById('flowScenarioBtns');
    const traceEl = document.getElementById('flowScenarioTrace');

    badgeEl.textContent = scenario.statusBadge;
    badgeEl.className = `px-2.5 py-0.5 rounded font-mono text-[11px] font-bold ${
      scenario.tone === 'success' ? 'nb-success-tint' : scenario.tone === 'danger' ? 'nb-danger-tint' : 'nb-warning-tint'
    }`;

    btnsEl.innerHTML = FLOW_SCENARIOS.map((sc) => {
      const active = sc.id === scenario.id;
      return `
        <button type="button" data-scenario-id="${sc.id}" class="js-flow-scenario min-h-[40px] px-3 py-1.5 rounded border-2 font-mono text-xs font-bold cursor-pointer ${
          active ? 'nb-cta' : 'nb-card'
        }">
          ${escapeHtml(sc.label)}
        </button>
      `;
    }).join('');

    btnsEl.querySelectorAll('.js-flow-scenario').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeScenarioId = btn.dataset.scenarioId;
        const sc = FLOW_SCENARIOS.find((s) => s.id === activeScenarioId);
        if (sc && sc.failStage !== null) activeFlowIndex = sc.failStage;
        renderFlowLab();
      });
    });

    traceEl.innerHTML = `
      <p class="font-sans text-xs sm:text-sm font-semibold mb-1.5">${escapeHtml(scenario.summary)}</p>
      ${scenario.trace.map((line) => `<p class="nb-muted leading-relaxed">› ${escapeHtml(line)}</p>`).join('')}
    `;

    const grid = document.getElementById('flowStagesGrid');
    grid.innerHTML = FLOW_STAGES.map((st, idx) => {
      const active = idx === activeFlowIndex;
      const isFail = scenario.failStage === idx;
      return `
        <button
          type="button"
          data-flow-idx="${idx}"
          class="js-flow-btn text-left p-3.5 rounded cursor-pointer ${
            active ? 'nb-cta' : isFail ? 'nb-danger-tint' : 'nb-elevated'
          }"
        >
          <div class="flex items-center justify-between font-mono text-[10px] font-bold">
            <span>STAGE ${st.step} ${isFail ? '• STOP' : ''}</span>
            <span class="opacity-80">${st.tag}</span>
          </div>
          <p class="font-display font-bold text-sm sm:text-base mt-1">${st.name}</p>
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
      <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 nb-border-soft pb-2.5">
        <h3 class="font-display font-bold text-lg sm:text-xl">Stage ${st.step}: ${st.name}</h3>
        <span class="px-2.5 py-0.5 rounded nb-ink-panel font-mono text-xs font-bold">${st.tag}</span>
      </div>
      <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(st.what)}</p>
      <div class="rounded overflow-hidden code-card">
        <div class="px-3.5 py-2 code-card-head font-mono text-[11px] font-bold nb-accent-text uppercase">Payload / Headers / Query</div>
        <pre class="code-scroll p-4"><code class="language-javascript">${escapeHtml(st.payload)}</code></pre>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div class="rounded p-3.5 space-y-1 nb-warning-tint">
          <p class="font-mono text-xs font-bold uppercase">Most Common Error</p>
          <p class="text-sm font-semibold">${escapeHtml(st.error)}</p>
        </div>
        <div class="rounded p-3.5 space-y-1 nb-success-tint">
          <p class="font-mono text-xs font-bold uppercase">Exact Fix</p>
          <p class="text-sm">${escapeHtml(st.fix)}</p>
        </div>
      </div>
    `;
    highlightCodeBlocks(detailEl);
  }

  /* =======================================================================
     10. 66-DAY HABIT GRID VIEW
     ======================================================================= */
  function renderHabitView() {
    const todayKey = getTodayKey();
    const startKey = state.habitStartDate || todayKey;
    const stats = computeHabitStats(state.habitLog, startKey, todayKey);

    document.getElementById('habitStreakBadge').textContent = `🔥 ${stats.currentStreak}-Day Streak`;
    document.getElementById('habitStatCurrent').textContent = `${stats.currentStreak}d`;
    document.getElementById('habitStatBest').textContent = `${stats.bestStreak}d`;
    document.getElementById('habitStatFull').textContent = String(stats.fullCount);
    document.getElementById('habitStatSprint').textContent = String(stats.sprintCount);

    const alertEl = document.getElementById('habitGraceAlert');
    if (stats.graceActiveToday) {
      alertEl.className = 'rounded p-3.5 font-mono text-xs font-bold leading-relaxed nb-warning-tint';
      alertEl.textContent = '🛡️ GRACE SHIELD ACTIVE: You missed yesterday, so your streak is protected for today! Finish a Full Session or 10-Min Sprint tonight so you Never Miss Twice.';
    } else if (stats.currentStreak > 0) {
      alertEl.className = 'rounded p-3.5 font-mono text-xs font-bold leading-relaxed nb-success-tint';
      alertEl.textContent = `🛡️ NEVER MISS TWICE ACTIVE: ${stats.currentStreak}-day streak (${stats.graceShieldsInStreak} single-day gap absorbed). Missing 1 day activates a Grace Shield; 2 consecutive missed days reset the streak.`;
    } else {
      alertEl.className = 'rounded p-3.5 font-mono text-xs font-bold leading-relaxed nb-elevated';
      alertEl.textContent = 'Start your 66-day chain today. Complete a Full Session (45m) or Tired / 10-Min Sprint — Never Miss Twice keeps a 1-day slip protected by a Grace Shield.';
    }

    const gridEl = document.getElementById('habitGrid66');
    const cells = [];
    for (let i = 0; i < 66; i++) {
      const dateKey = addDays(startKey, i);
      const entry = state.habitLog[dateKey];
      const isToday = dateKey === todayKey;
      const isFuture = dateKey > todayKey;

      // Determine if this past missed day was a 1-day Grace Shield gap
      let cls = 'habit-missed';
      let label = 'Missed';
      if (entry === 'full') {
        cls = 'habit-full';
        label = 'Full Session (45m)';
      } else if (entry === 'sprint') {
        cls = 'habit-sprint';
        label = '10-Min Sprint';
      } else if (isFuture) {
        cls = 'habit-future';
        label = 'Upcoming';
      } else if (!isToday) {
        const prevDone = Boolean(state.habitLog[addDays(dateKey, -1)]);
        const nextDone = Boolean(state.habitLog[addDays(dateKey, 1)]) || isToday;
        if (prevDone && nextDone) {
          cls = 'habit-grace';
          label = 'Grace Shield (1-day gap)';
        }
      } else {
        label = 'Today (Pending)';
      }

      cells.push(`
        <button
          type="button"
          data-day-num="${i + 1}"
          data-day-date="${dateKey}"
          data-day-label="${label}"
          class="js-habit-cell habit-cell ${cls} ${isToday ? 'habit-today' : ''} flex items-center justify-center font-mono text-[10px] font-bold cursor-pointer"
          title="Day ${i + 1} (${dateKey}): ${label}"
          aria-label="Day ${i + 1} ${dateKey}: ${label}"
        >
          <span class="${entry === 'full' ? 'text-white' : 'opacity-70'}">${i + 1}</span>
        </button>
      `);
    }
    gridEl.innerHTML = cells.join('');

    gridEl.querySelectorAll('.js-habit-cell').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('habitCellInspector').textContent =
          `Day ${btn.dataset.dayNum} (${btn.dataset.dayDate}) — ${btn.dataset.dayLabel}`;
      });
    });

    if (GoogleSync) renderGoogleSyncUI(GoogleSync.getStatus());
  }

  /* =======================================================================
     11. EXPORT / IMPORT / RENDER ALL / EVENTS
     ======================================================================= */
  function exportProgressJson() {
    const payload = {
      app: 'Full-Stack Hybrid Handbook (2026)',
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
    showToast('Progress exported!');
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
        renderAll();
        showToast('Progress imported!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  function renderAll() {
    renderTodayView();
    renderTopicTags();
    renderRoadmap();
    if (currentView === 'lab') renderFlowLab();
    if (currentView === 'habit') renderHabitView();
  }

  function bindEvents() {
    // 4-tab navigation (desktop + mobile)
    document.querySelectorAll('.js-nav-tab, .js-mobile-nav').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Dark/Light Theme toggle
    document.getElementById('btnThemeToggle').addEventListener('click', toggleTheme);

    // Today's Mission CTAs
    document.getElementById('btnStartFullSession').addEventListener('click', () => {
      openLessonReader(getActiveLesson().id, 'full');
    });
    document.getElementById('btnStartSprintSession').addEventListener('click', () => {
      openLessonReader(getActiveLesson().id, 'tired');
    });
    document.getElementById('btnStartLaunchpad').addEventListener('click', () => {
      openLessonReader(getActiveLesson().id, 'launchpad');
    });
    document.getElementById('btnPickOtherLesson').addEventListener('click', () => {
      switchView('roadmap');
    });
    document.getElementById('btnEditBreadcrumb').addEventListener('click', () => {
      openTomorrowModal('edit');
    });

    // Roadmap Search, Tags & Status Filter
    document.getElementById('roadmapSearchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderRoadmap();
    });
    document.getElementById('roadmapStatusFilter').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderRoadmap();
    });
    document.getElementById('topicTagsBar').addEventListener('click', (e) => {
      const chip = e.target.closest('.js-topic-chip');
      if (!chip) return;
      activeTag = chip.dataset.tag;
      renderTopicTags();
      renderRoadmap();
    });
    document.getElementById('btnResetSearchFilter').addEventListener('click', () => {
      searchQuery = '';
      statusFilter = 'all';
      activeTag = 'all';
      document.getElementById('roadmapSearchInput').value = '';
      document.getElementById('roadmapStatusFilter').value = 'all';
      renderTopicTags();
      renderRoadmap();
    });

    // Delegated clicks (Roadmap lessons, Google Sync buttons)
    document.addEventListener('click', (e) => {
      const lessonCard = e.target.closest('.js-open-lesson');
      if (lessonCard) {
        openLessonReader(lessonCard.dataset.openLesson, 'full');
        return;
      }

      if (e.target.closest('.js-google-action')) {
        handleGoogleAction();
        return;
      }

      if (e.target.closest('.js-google-setup')) {
        openGoogleSetupModal();
        return;
      }

      if (e.target.closest('.js-google-signout') && GoogleSync) {
        GoogleSync.signOut();
        showToast('Signed out of Google Sync');
      }
    });

    document.addEventListener('keydown', (e) => {
      const card = e.target.closest('.js-open-lesson');
      if (card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openLessonReader(card.dataset.openLesson, 'full');
      }
    });

    document.getElementById('curriculumContainer').addEventListener('change', (e) => {
      const chk = e.target.closest('.js-milestone-toggle');
      if (!chk) return;
      const mId = chk.dataset.milestoneId;
      if (chk.checked) {
        state.milestones[mId] = true;
        showToast('Milestone shipped! 🎉');
      } else {
        delete state.milestones[mId];
      }
      saveState();
      renderRoadmap();
    });

    // Lesson Reader Controls
    document.getElementById('btnCloseReader').addEventListener('click', closeLessonReader);
    document.getElementById('btnFocusMode').addEventListener('click', () => {
      focusMode = !focusMode;
      document.getElementById('lessonReaderBackdrop').classList.toggle('reader-focus-active', focusMode);
      renderReaderContent();
    });
    document.getElementById('btnReaderBookmark').addEventListener('click', () => {
      if (!activeLessonId) return;
      if (state.bookmarks[activeLessonId]) {
        delete state.bookmarks[activeLessonId];
        showToast('Bookmark removed');
      } else {
        state.bookmarks[activeLessonId] = true;
        showToast('Lesson bookmarked!');
      }
      saveState();
      renderReaderContent();
      renderRoadmap();
    });
    document.getElementById('btnModeFull').addEventListener('click', () => {
      readerMode = 'full';
      readerStep = 0;
      startReaderTimer(25);
      renderReaderContent();
    });
    document.getElementById('btnModeTired').addEventListener('click', () => {
      readerMode = 'tired';
      startReaderTimer(10);
      renderReaderContent();
    });

    // Integrated Reader Pomodoro Controls
    document.getElementById('btnReaderTimerToggle').addEventListener('click', () => {
      if (readerTimerInterval) stopReaderTimer();
      else startReaderTimer();
    });
    document.getElementById('btnReaderTimerReset').addEventListener('click', () => {
      stopReaderTimer();
      readerTimerSeconds = readerTimerMinutes * 60;
      updateReaderTimerUI();
    });
    document.getElementById('readerTimerPreset').addEventListener('change', (e) => {
      startReaderTimer(Number(e.target.value));
    });

    // Chunk Prev / Next Navigation
    document.getElementById('btnChunkPrev').addEventListener('click', () => {
      if (readerMode === 'tired') {
        readerMode = 'full';
        readerStep = 0;
        startReaderTimer(25);
        renderReaderContent();
      } else if (readerMode === 'launchpad') {
        completeActiveSession('sprint');
      } else if (readerStep > 0) {
        readerStep--;
        renderReaderContent();
      }
    });

    document.getElementById('btnChunkNext').addEventListener('click', () => {
      if (readerMode === 'tired') {
        completeActiveSession('sprint');
      } else if (readerMode === 'launchpad') {
        readerMode = 'full';
        readerStep = 1;
        startReaderTimer(25);
        renderReaderContent();
      } else if (readerStep < 3) {
        readerStep++;
        renderReaderContent();
      } else {
        completeActiveSession('full');
      }
    });

    // Tomorrow Breadcrumb Modal
    document.querySelectorAll('.js-tomorrow-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('inputTomorrowNote').value = btn.textContent.trim();
      });
    });
    document.getElementById('btnSaveTomorrow').addEventListener('click', () => {
      state.tomorrowNote = document.getElementById('inputTomorrowNote').value.trim();
      state.tomorrowNoteUpdatedAt = Date.now();
      saveState();
      renderTodayView();
      closeTomorrowModal();
      showToast('Tomorrow’s breadcrumb saved!');
    });
    document.getElementById('btnSkipTomorrow').addEventListener('click', closeTomorrowModal);

    // Google Setup Modal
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

    // Export / Import / Print / Reset
    document.getElementById('btnExportJson').addEventListener('click', exportProgressJson);
    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      importProgressJson(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('btnPrintPdf').addEventListener('click', () => window.print());
    document.getElementById('btnOpenReset').addEventListener('click', () => {
      document.getElementById('resetModal').classList.remove('hidden');
    });
    document.getElementById('btnCancelReset').addEventListener('click', () => {
      document.getElementById('resetModal').classList.add('hidden');
    });
    document.getElementById('btnCancelResetX').addEventListener('click', () => {
      document.getElementById('resetModal').classList.add('hidden');
    });
    document.getElementById('btnConfirmReset').addEventListener('click', () => {
      const currentTheme = state.theme;
      state = getDefaultState();
      state.theme = currentTheme;
      saveState();
      renderAll();
      document.getElementById('resetModal').classList.add('hidden');
      showToast('All local progress cleared.');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('tomorrowModal').classList.contains('hidden')) closeTomorrowModal();
        else if (!document.getElementById('googleSetupModal').classList.contains('hidden')) closeGoogleSetupModal();
        else if (!document.getElementById('resetModal').classList.contains('hidden')) document.getElementById('resetModal').classList.add('hidden');
        else if (!document.getElementById('lessonReaderBackdrop').classList.contains('hidden')) closeLessonReader();
      }
    });
  }

  /* =======================================================================
     12. PWA INSTALL & SERVICE WORKER
     ======================================================================= */
  let deferredInstallPrompt = null;

  function initPWA() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.querySelectorAll('.js-install-btn').forEach((btn) => btn.classList.remove('hidden'));
    });

    document.querySelectorAll('.js-install-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        try {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
        } catch {
          // Ignore cancel
        } finally {
          deferredInstallPrompt = null;
          document.querySelectorAll('.js-install-btn').forEach((b) => b.classList.add('hidden'));
        }
      });
    });

    const isSafeHost =
      location.protocol === 'https:' ||
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1';

    if ('serviceWorker' in navigator && isSafeHost) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // Export computeHabitStats for automated verification
  window.__HANDBOOK_TEST__ = { computeHabitStats };

  // Boot
  applyTheme(state.theme);
  renderAll();
  switchView('today');
  bindEvents();
  initPWA();

  if (GoogleSync) {
    GoogleSync.subscribe(renderGoogleSyncUI);
  }
})();
