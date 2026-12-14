/* =========================================================================
   Full-Stack Consistency & Study Tracker (2026)
   Today Mission + Simple Checklist + 66-Day Never-Miss-Twice + Google Sync
   ========================================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'hybrid_handbook_2026_v5';
  const LEGACY_KEYS = ['hybrid_handbook_2026_v4', 'hybrid_handbook_2026_v3', 'hybrid_handbook_2026_v2'];

  const { PHASES, TOPICS } = window.HANDBOOK_DATA;
  const GoogleSync = window.GoogleCloudSync;

  /* =======================================================================
     1. DATE & "NEVER MISS TWICE" HABIT ENGINE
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

  function computeHabitStats(habitLog, startDateKey, todayKey) {
    const log = habitLog || {};
    const start = startDateKey || todayKey;
    const todayDone = Boolean(log[todayKey]);

    let currentStreak = 0;
    let consecutiveMisses = 0;
    let graceActiveToday = false;
    let graceShieldsInStreak = 0;

    let cursor = todayKey;
    if (!todayDone) {
      const yesterday = addDays(todayKey, -1);
      if (yesterday >= start) {
        if (log[yesterday]) {
          cursor = yesterday;
        } else {
          const twoDaysAgo = addDays(todayKey, -2);
          if (twoDaysAgo >= start && log[twoDaysAgo]) {
            graceActiveToday = true;
            graceShieldsInStreak = 1;
            consecutiveMisses = 1;
            cursor = twoDaysAgo;
          } else {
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
          graceShieldsInStreak = Math.max(0, graceShieldsInStreak - 1);
          break;
        }
      }
      cursor = addDays(cursor, -1);
    }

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
        if (runMisses >= 2) run = 0;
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
     2. STATE MANAGEMENT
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
      customTopics: [],         // [{ id, phaseId, title, source, url }]
      topicLinks: {},           // { topicId: "https://..." }
      hiddenTopics: {},         // { topicId: true }
      sessionHistory: [],       // [{ id, date, type, topicTitle, note, ts }]
      habitLog: {},             // { "YYYY-MM-DD": "full" | "sprint" }
      habitStartDate: today,
      tomorrowNote: '',
      tomorrowUrl: '',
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
      customTopics: Array.isArray(parsed.customTopics) ? parsed.customTopics : [],
      topicLinks: parsed.topicLinks && typeof parsed.topicLinks === 'object' ? parsed.topicLinks : {},
      hiddenTopics: parsed.hiddenTopics || {},
      sessionHistory: Array.isArray(parsed.sessionHistory) ? parsed.sessionHistory : [],
      habitLog,
      habitStartDate: parsed.habitStartDate || inferredStart,
      tomorrowNote: typeof parsed.tomorrowNote === 'string' ? parsed.tomorrowNote : '',
      tomorrowUrl: typeof parsed.tomorrowUrl === 'string' ? parsed.tomorrowUrl : '',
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
  let trackerFilter = 'all';
  let editingTopicId = null;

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
  }

  /* =======================================================================
     3. UTILITIES
     ======================================================================= */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return '';
  }

  function highlightText(text, q) {
    const safe = escapeHtml(text);
    if (!q || !q.trim()) return safe;
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="search-hit">$1</mark>');
  }

  function getAllTopics() {
    const starter = TOPICS.filter((t) => !state.hiddenTopics[t.id]).map((t) => ({
      ...t,
      isCustom: false,
      url: state.topicLinks[t.id] !== undefined ? state.topicLinks[t.id] : t.url
    }));
    const custom = (state.customTopics || []).map((t) => ({
      ...t,
      isCustom: true,
      url: state.topicLinks[t.id] !== undefined ? state.topicLinks[t.id] : (t.url || '')
    }));
    return [...starter, ...custom];
  }

  function getActiveTopic() {
    const all = getAllTopics();
    const pinned = all.find((t) => t.id === state.lastLessonId);
    if (pinned) return pinned;
    return all.find((t) => !state.mastered[t.id]) || all[0];
  }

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
        setTimeout(() => { btnEl.textContent = orig; }, 1400);
      }
      showToast('Copied!');
    } catch {
      showToast('Copy manually.');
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
      // Blocked by browser policy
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
              ${status.configured ? 'Sign in with Google to sync across phone & desktop' : 'Google Client ID needed'}
            </p>
            <p class="font-mono text-xs nb-muted mt-0.5">
              Saves your 66-day habit grid, custom links, and breadcrumbs privately in Google Drive.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" class="js-google-action min-h-[44px] px-4 rounded nb-cta nb-hard-sm nb-press font-mono text-xs font-bold cursor-pointer">
              G Sign in with Google
            </button>
            <button type="button" class="js-google-setup min-h-[44px] px-3 rounded nb-card font-mono text-xs font-bold cursor-pointer">
              Client ID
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
      if (msg === 'NO_CLIENT_ID') openGoogleSetupModal();
      else if (msg === 'GIS_NOT_LOADED') showToast('Google Sign-In script unavailable offline.');
      else showToast(`Google Login: ${msg}`);
    }
  }

  function openGoogleSetupModal() {
    document.getElementById('currentOriginDisplay').value = window.location.origin;
    if (GoogleSync) document.getElementById('inputGoogleClientId').value = GoogleSync.getClientId();
    document.getElementById('googleSetupModal').classList.remove('hidden');
  }

  function closeGoogleSetupModal() {
    document.getElementById('googleSetupModal').classList.add('hidden');
  }

  /* =======================================================================
     5. NAVIGATION & INLINE TIMER
     ======================================================================= */
  const TIMER_STORAGE_KEY = 'hybrid_handbook_timer_v1';
  let timerMinutes = 25;
  let timerSecondsLeft = 25 * 60;
  let timerEndAt = null;
  let timerInterval = null;

  function saveTimerState() {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify({
        running: Boolean(timerInterval),
        presetMins: timerMinutes,
        remainingSecs: timerSecondsLeft,
        endAt: timerEndAt
      }));
    } catch {
      // Ignore storage errors
    }
  }

  function restoreTimerState() {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      timerMinutes = Number(saved.presetMins) || 25;
      if (saved.running && saved.endAt) {
        const diff = Math.ceil((Number(saved.endAt) - Date.now()) / 1000);
        if (diff > 0) {
          timerSecondsLeft = diff;
          timerEndAt = Number(saved.endAt);
          runTimerTick();
        } else {
          timerSecondsLeft = timerMinutes * 60;
          timerEndAt = null;
          saveTimerState();
        }
      } else {
        timerSecondsLeft = Math.max(1, Number(saved.remainingSecs) || timerMinutes * 60);
        timerEndAt = null;
      }
    } catch {
      // Ignore corrupt timer storage
    }
  }

  function updateTimerUI() {
    const m = String(Math.floor(timerSecondsLeft / 60)).padStart(2, '0');
    const s = String(timerSecondsLeft % 60).padStart(2, '0');
    document.getElementById('timerClock').textContent = `${m}:${s}`;
    document.getElementById('btnTimerToggle').textContent = timerInterval ? 'Pause' : 'Start';
    document.getElementById('btnTimerBeep').textContent = state.beepEnabled ? '🔊 Beep' : '🔇 Muted';

    document.querySelectorAll('.js-timer-preset').forEach((btn) => {
      const mins = Number(btn.dataset.mins);
      btn.className = mins === timerMinutes
        ? 'js-timer-preset min-h-[38px] px-3 py-1.5 rounded nb-cta font-mono text-xs font-bold cursor-pointer'
        : 'js-timer-preset min-h-[38px] px-3 py-1.5 rounded nb-page border-2 nb-border font-mono text-xs font-bold cursor-pointer';
    });
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    if (timerEndAt) {
      timerSecondsLeft = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
      timerEndAt = null;
    }
    saveTimerState();
    updateTimerUI();
  }

  function runTimerTick() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (timerEndAt) {
        timerSecondsLeft = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
      } else {
        timerSecondsLeft--;
      }
      updateTimerUI();
      if (timerSecondsLeft <= 0) {
        stopTimer();
        state.timerSessions += 1;
        saveState();
        playCompletionBeep();
        showToast('Timer complete! Tap "Done Full Session" or "10-Min Sprint" to log today.');
        timerSecondsLeft = timerMinutes * 60;
        saveTimerState();
        updateTimerUI();
      }
    }, 1000);
    updateTimerUI();
  }

  function startTimer(minutes) {
    clearInterval(timerInterval);
    timerInterval = null;
    if (typeof minutes === 'number') {
      timerMinutes = minutes;
      timerSecondsLeft = minutes * 60;
    }
    timerEndAt = Date.now() + timerSecondsLeft * 1000;
    saveTimerState();
    runTimerTick();
  }

  function switchView(viewName) {
    currentView = viewName;
    ['today', 'tracker', 'habit'].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
    });

    document.querySelectorAll('.js-nav-tab').forEach((btn) => {
      if (!btn.closest('nav')) return;
      const active = btn.dataset.view === viewName;
      btn.className = active
        ? 'js-nav-tab px-3.5 py-2 rounded font-mono text-xs font-bold border-2 nb-cta cursor-pointer transition-colors'
        : 'js-nav-tab px-3.5 py-2 rounded font-mono text-xs font-bold border-2 nb-border nb-elevated cursor-pointer transition-colors';
    });

    document.querySelectorAll('.js-mobile-nav').forEach((btn) => {
      btn.classList.toggle('nb-cta', btn.dataset.view === viewName);
    });

    if (viewName === 'tracker') renderTrackerView();
    if (viewName === 'habit') renderHabitView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =======================================================================
     6. TODAY VIEW
     ======================================================================= */
  function renderTodayView() {
    const todayKey = getTodayKey();
    const stats = computeHabitStats(state.habitLog, state.habitStartDate, todayKey);
    const allTopics = getAllTopics();
    const active = getActiveTopic();
    const doneCount = allTopics.filter((t) => state.mastered[t.id]).length;

    document.getElementById('navStreakPill').textContent = `🔥 ${stats.currentStreak}d`;
    document.getElementById('todayDateLabel').textContent = todayKey;

    const shieldEl = document.getElementById('todayShieldBanner');
    if (stats.graceActiveToday) {
      shieldEl.className = 'px-2.5 py-1 rounded font-mono text-[11px] font-bold nb-warning-tint';
      shieldEl.textContent = `🛡️ Grace Shield Active — Log today to save ${stats.currentStreak}d streak`;
    } else if (stats.currentStreak > 0) {
      shieldEl.className = 'px-2.5 py-1 rounded font-mono text-[11px] font-bold nb-success-tint';
      shieldEl.textContent = `🔥 ${stats.currentStreak}-Day Streak • Never Miss Twice`;
    } else {
      shieldEl.className = 'px-2.5 py-1 rounded font-mono text-[11px] font-bold nb-elevated';
      shieldEl.textContent = '🛡️ Never Miss Twice Ready';
    }

    // Breadcrumb + Optional Link
    document.getElementById('todayBreadcrumbText').textContent =
      state.tomorrowNote && state.tomorrowNote.trim()
        ? state.tomorrowNote.trim()
        : 'No breadcrumb yet — log a session today to leave yourself a 1-line starting cue.';

    const bcLinkWrap = document.getElementById('todayBreadcrumbLinkWrap');
    const bcLinkEl = document.getElementById('todayBreadcrumbLink');
    const cleanBcUrl = safeUrl(state.tomorrowUrl);
    if (cleanBcUrl) {
      bcLinkEl.href = cleanBcUrl;
      bcLinkWrap.classList.remove('hidden');
    } else {
      bcLinkWrap.classList.add('hidden');
    }

    // Active Topic Card
    if (active) {
      const phase = PHASES.find((p) => p.id === active.phaseId) || { badge: 'CUSTOM', title: 'Custom' };
      document.getElementById('todayPhaseBadge').textContent = phase.badge;
      document.getElementById('todaySourceBadge').textContent = active.source || 'Study';
      document.getElementById('todayTopicTitle').textContent = active.title;

      const linkEl = document.getElementById('todayTopicLink');
      const linkText = document.getElementById('todayTopicLinkText');
      const cleanUrl = safeUrl(active.url);
      if (cleanUrl) {
        linkEl.href = cleanUrl;
        linkEl.classList.remove('hidden');
        linkText.textContent = `Open in ${active.source || 'Browser'}`;
      } else {
        linkEl.classList.add('hidden');
      }
    }

    document.getElementById('todayStatDone').textContent = `${doneCount} / ${allTopics.length}`;
    document.getElementById('todayStatHabitDays').textContent = `${stats.totalDaysDone} / 66`;
    document.getElementById('todayStatState').textContent =
      stats.todayState === 'full'
        ? 'Full Done ✓'
        : stats.todayState === 'sprint'
        ? 'Sprint ⚡'
        : 'Pending';

    updateTimerUI();
  }

  function logTodaySession(type) {
    const todayKey = getTodayKey();
    const existing = state.habitLog[todayKey];
    if (type === 'full' || !existing) {
      state.habitLog[todayKey] = type;
    }
    if (!state.activeDates.includes(todayKey)) {
      state.activeDates.push(todayKey);
      state.activeDates.sort();
    }

    const active = getActiveTopic();
    const markDone = document.getElementById('chkMarkTopicDone').checked;
    if (markDone && active) {
      state.mastered[active.id] = true;
      const all = getAllTopics();
      const next = all.find((t) => !state.mastered[t.id]);
      if (next) state.lastLessonId = next.id;
    }

    const elapsedMins = Math.max(
      type === 'full' ? 45 : 10,
      Math.round((timerMinutes * 60 - timerSecondsLeft) / 60)
    );

    state.sessionHistory = [
      {
        id: `${todayKey}-${Date.now()}`,
        date: todayKey,
        type,
        durationMins: elapsedMins,
        topicId: active ? active.id : '',
        topicTitle: active ? active.title : 'Study Session',
        note: '',
        ts: Date.now()
      },
      ...(state.sessionHistory || [])
    ].slice(0, 30);

    stopTimer();
    timerSecondsLeft = timerMinutes * 60;
    saveTimerState();
    saveState();
    renderAll();
    openTomorrowModal(type);
  }

  /* =======================================================================
     7. TRACKER VIEW (LIGHTWEIGHT CHECKLIST + CUSTOM LINKS)
     ======================================================================= */
  function populatePhaseSelect() {
    const sel = document.getElementById('selectNewPhase');
    if (!sel) return;
    sel.innerHTML = PHASES.map((p) => `<option value="${p.id}">${p.badge}: ${escapeHtml(p.title)}</option>`).join('');
  }

  function topicMatches(topic, q) {
    const done = Boolean(state.mastered[topic.id]);
    if (trackerFilter === 'done' && !done) return false;
    if (trackerFilter === 'pending' && done) return false;
    if (['YouTube', 'Odin Project', 'W3Schools', 'Docs', 'Project'].includes(trackerFilter) && topic.source !== trackerFilter) {
      return false;
    }
    if (!q) return true;
    const needle = q.toLowerCase();
    return (
      topic.title.toLowerCase().includes(needle) ||
      (topic.source || '').toLowerCase().includes(needle)
    );
  }

  function renderTrackerView() {
    const all = getAllTopics();
    const doneTotal = all.filter((t) => state.mastered[t.id]).length;
    document.getElementById('trackerProgressPill').textContent = `${doneTotal} / ${all.length} Done`;

    const q = searchQuery.trim();
    const container = document.getElementById('trackerContainer');
    const emptyEl = document.getElementById('trackerEmpty');
    let shown = 0;

    const html = PHASES.map((phase) => {
      const items = all.filter((t) => t.phaseId === phase.id && topicMatches(t, q));
      if (items.length === 0) return '';
      shown += items.length;

      const phaseAll = all.filter((t) => t.phaseId === phase.id);
      const phaseDone = phaseAll.filter((t) => state.mastered[t.id]).length;
      const mDone = Boolean(state.milestones[phase.id]);

      const rowsHtml = items.map((item) => {
        const done = Boolean(state.mastered[item.id]);
        const isPinned = state.lastLessonId === item.id;
        const link = safeUrl(item.url);

        return `
          <div class="nb-elevated rounded p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <label class="flex items-start gap-3 min-w-0 flex-1 cursor-pointer">
              <input type="checkbox" class="custom-check mt-0.5 js-topic-check" data-topic-id="${escapeHtml(item.id)}" ${done ? 'checked' : ''} />
              <div class="min-w-0 space-y-1">
                <p class="text-sm sm:text-[15px] font-semibold leading-snug ${done ? 'line-through opacity-60' : ''}">
                  ${highlightText(item.title, q)}
                </p>
                <div class="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                  <span class="px-2 py-0.5 rounded nb-card">${escapeHtml(item.source || 'Study')}</span>
                  ${isPinned ? '<span class="px-2 py-0.5 rounded nb-cta">PINNED TODAY</span>' : ''}
                </div>
              </div>
            </label>

            <div class="flex flex-wrap items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
              ${
                link
                  ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="min-h-[36px] px-2.5 py-1 rounded nb-card font-mono text-[11px] font-bold inline-flex items-center gap-1">Open ↗</a>`
                  : ''
              }
              <button type="button" data-edit-topic="${escapeHtml(item.id)}" class="js-edit-topic min-h-[36px] px-2.5 py-1 rounded nb-page border-2 nb-border font-mono text-[11px] font-bold cursor-pointer">
                ${link ? 'Link' : '+ Link'}
              </button>
              <button type="button" data-pin-topic="${escapeHtml(item.id)}" class="js-pin-topic min-h-[36px] px-2.5 py-1 rounded ${isPinned ? 'nb-cta' : 'nb-page border-2 nb-border'} font-mono text-[11px] font-bold cursor-pointer">
                ${isPinned ? '🎯 Active' : 'Focus'}
              </button>
              ${
                item.isCustom
                  ? `<button type="button" data-del-topic="${escapeHtml(item.id)}" class="js-del-topic min-h-[36px] px-2.5 py-1 rounded nb-danger-tint font-mono text-[11px] font-bold cursor-pointer" title="Delete custom item">✕</button>`
                  : ''
              }
            </div>
          </div>
        `;
      }).join('');

      return `
        <section class="nb-card rounded-md p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded nb-ink-panel font-mono text-[10px] font-bold">${phase.badge}</span>
              <h3 class="font-display font-bold text-lg">${escapeHtml(phase.title)}</h3>
            </div>
            <span class="font-mono text-xs font-bold nb-elevated px-2.5 py-1 rounded">${phaseDone} / ${phaseAll.length}</span>
          </div>

          <div class="space-y-2">${rowsHtml}</div>

          <label class="flex items-center gap-2.5 pt-2 border-t-2 nb-border-soft cursor-pointer">
            <input type="checkbox" class="custom-check js-milestone-check" data-phase-id="${phase.id}" ${mDone ? 'checked' : ''} />
            <span class="font-mono text-xs font-bold ${mDone ? 'line-through opacity-60' : 'nb-accent-text'}">
              Milestone: ${escapeHtml(phase.milestone)}
            </span>
          </label>
        </section>
      `;
    }).join('');

    container.innerHTML = html;
    emptyEl.classList.toggle('hidden', shown > 0);
  }

  /* =======================================================================
     8. 66-DAY HABIT VIEW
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
      alertEl.textContent = '🛡️ GRACE SHIELD ACTIVE: You missed yesterday, so your streak is protected today! Log a Full Session or 10-Min Sprint tonight so you Never Miss Twice.';
    } else if (stats.currentStreak > 0) {
      alertEl.className = 'rounded p-3.5 font-mono text-xs font-bold leading-relaxed nb-success-tint';
      alertEl.textContent = `🛡️ NEVER MISS TWICE: ${stats.currentStreak}-day streak (${stats.graceShieldsInStreak} 1-day gap absorbed). Missing 1 day activates a Grace Shield; 2 consecutive missed days reset the streak.`;
    } else {
      alertEl.className = 'rounded p-3.5 font-mono text-xs font-bold leading-relaxed nb-elevated';
      alertEl.textContent = 'Log your first Full Session or 10-Min Sprint on the Today tab to start your 66-day chain.';
    }

    const gridEl = document.getElementById('habitGrid66');
    const cells = [];
    for (let i = 0; i < 66; i++) {
      const dateKey = addDays(startKey, i);
      const entry = state.habitLog[dateKey];
      const isToday = dateKey === todayKey;
      const isFuture = dateKey > todayKey;

      let cls = 'habit-missed';
      let label = 'Missed';
      if (entry === 'full') {
        cls = 'habit-full';
        label = 'Full Session';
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

    const histEl = document.getElementById('sessionHistoryList');
    const hist = (state.sessionHistory || []).slice(0, 12);
    if (hist.length === 0) {
      histEl.innerHTML = `<p class="text-xs font-mono nb-muted">No sessions logged yet.</p>`;
    } else {
      histEl.innerHTML = hist.map((s) => `
        <div class="nb-elevated rounded px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs">
          <div class="min-w-0 space-y-0.5">
            <div>
              <span class="font-mono font-bold nb-muted mr-2">${escapeHtml(s.date)}</span>
              <span class="font-semibold">${escapeHtml(s.topicTitle || 'Study Session')}</span>
              ${s.durationMins ? `<span class="font-mono text-[10px] nb-muted ml-1.5">(${s.durationMins}m)</span>` : ''}
            </div>
            ${s.note ? `<p class="font-mono text-[11px] nb-muted truncate">↳ ${escapeHtml(s.note)}</p>` : ''}
          </div>
          <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${s.type === 'full' ? 'nb-cta' : 'nb-card'}">
            ${s.type === 'full' ? 'FULL ✓' : '10m SPRINT ⚡'}
          </span>
        </div>
      `).join('');
    }

    if (GoogleSync) renderGoogleSyncUI(GoogleSync.getStatus());
  }

  /* =======================================================================
     9. MODALS, EXPORT/IMPORT & EVENT BINDING
     ======================================================================= */
  function openTomorrowModal(sessionType) {
    const badge = document.getElementById('tomorrowModalBadge');
    if (sessionType === 'full') badge.textContent = 'Full Session Logged ✓';
    else if (sessionType === 'sprint') badge.textContent = '10-Min Sprint Logged ⚡';
    else badge.textContent = 'Update Breadcrumb';

    document.getElementById('inputTomorrowNote').value = state.tomorrowNote || '';
    document.getElementById('inputTomorrowUrl').value = state.tomorrowUrl || '';
    document.getElementById('tomorrowModal').classList.remove('hidden');
    setTimeout(() => document.getElementById('inputTomorrowNote').focus(), 40);
  }

  function closeTomorrowModal() {
    document.getElementById('tomorrowModal').classList.add('hidden');
  }

  function openEditTopicModal(topicId) {
    const topic = getAllTopics().find((t) => t.id === topicId);
    if (!topic) return;
    editingTopicId = topicId;
    document.getElementById('editTopicTitleLabel').textContent = topic.title;
    document.getElementById('inputEditTopicUrl').value = topic.url || '';
    document.getElementById('editTopicModal').classList.remove('hidden');
    setTimeout(() => document.getElementById('inputEditTopicUrl').focus(), 40);
  }

  function closeEditTopicModal() {
    editingTopicId = null;
    document.getElementById('editTopicModal').classList.add('hidden');
  }

  function exportProgressJson() {
    const payload = {
      app: 'Full-Stack Consistency Tracker (2026)',
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'consistency-tracker-2026.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup exported!');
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
        showToast('Backup imported!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  function renderAll() {
    renderTodayView();
    if (currentView === 'tracker') renderTrackerView();
    if (currentView === 'habit') renderHabitView();
  }

  function bindEvents() {
    // 3-Tab Nav (Desktop & Mobile)
    document.querySelectorAll('.js-nav-tab, .js-mobile-nav').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('btnThemeToggle').addEventListener('click', toggleTheme);

    // Today Controls
    document.getElementById('btnSwitchTopic').addEventListener('click', () => switchView('tracker'));
    document.getElementById('btnEditBreadcrumb').addEventListener('click', () => openTomorrowModal('edit'));
    document.getElementById('btnEditTodayTopicLink').addEventListener('click', () => {
      const active = getActiveTopic();
      if (active) openEditTopicModal(active.id);
    });

    // Inline Focus Timer
    document.getElementById('btnTimerToggle').addEventListener('click', () => {
      if (timerInterval) stopTimer();
      else startTimer();
    });
    document.getElementById('btnTimerReset').addEventListener('click', () => {
      stopTimer();
      timerSecondsLeft = timerMinutes * 60;
      saveTimerState();
      updateTimerUI();
    });
    document.getElementById('btnTimerBeep').addEventListener('click', () => {
      state.beepEnabled = !state.beepEnabled;
      saveState();
      updateTimerUI();
    });
    document.querySelectorAll('.js-timer-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.mins);
        startTimer(mins);
        showToast(`${mins}-min timer started!`);
      });
    });

    // 1-Tap Check-Ins
    document.getElementById('btnLogFull').addEventListener('click', () => logTodaySession('full'));
    document.getElementById('btnLogSprint').addEventListener('click', () => logTodaySession('sprint'));

    // Add Custom Topic Form
    document.getElementById('formAddTopic').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('inputNewTitle').value.trim();
      const rawUrl = document.getElementById('inputNewUrl').value.trim();
      const phaseId = document.getElementById('selectNewPhase').value;
      const source = document.getElementById('selectNewSource').value;
      if (!title) return;

      const id = `c-${Date.now()}`;
      state.customTopics.push({ id, phaseId, title, source, url: rawUrl });
      if (rawUrl) state.topicLinks[id] = rawUrl;
      state.lastLessonId = id;
      saveState();

      document.getElementById('inputNewTitle').value = '';
      document.getElementById('inputNewUrl').value = '';
      renderAll();
      showToast('Added & pinned to Today!');
    });

    // Tracker Search & Filter
    document.getElementById('trackerSearchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderTrackerView();
    });
    document.getElementById('trackerFilterSelect').addEventListener('change', (e) => {
      trackerFilter = e.target.value;
      renderTrackerView();
    });

    // Tracker Checklist & Actions (Delegated)
    document.getElementById('trackerContainer').addEventListener('change', (e) => {
      const topicChk = e.target.closest('.js-topic-check');
      if (topicChk) {
        const id = topicChk.dataset.topicId;
        if (topicChk.checked) {
          state.mastered[id] = true;
          showToast('Checked off ✓');
        } else {
          delete state.mastered[id];
        }
        saveState();
        renderAll();
        return;
      }

      const mChk = e.target.closest('.js-milestone-check');
      if (mChk) {
        const pid = mChk.dataset.phaseId;
        if (mChk.checked) {
          state.milestones[pid] = true;
          showToast('Milestone shipped! 🎉');
        } else {
          delete state.milestones[pid];
        }
        saveState();
        renderTrackerView();
      }
    });

    document.addEventListener('click', (e) => {
      const pinBtn = e.target.closest('.js-pin-topic');
      if (pinBtn) {
        state.lastLessonId = pinBtn.dataset.pinTopic;
        saveState();
        renderAll();
        showToast('Pinned as Today’s focus!');
        return;
      }

      const editBtn = e.target.closest('.js-edit-topic');
      if (editBtn) {
        openEditTopicModal(editBtn.dataset.editTopic);
        return;
      }

      const delBtn = e.target.closest('.js-del-topic');
      if (delBtn) {
        const id = delBtn.dataset.delTopic;
        state.customTopics = (state.customTopics || []).filter((t) => t.id !== id);
        delete state.mastered[id];
        delete state.topicLinks[id];
        saveState();
        renderAll();
        showToast('Custom item deleted.');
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

    // Tomorrow Modal
    document.querySelectorAll('.js-tomorrow-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('inputTomorrowNote').value = btn.textContent.trim();
      });
    });
    document.getElementById('btnSaveTomorrow').addEventListener('click', () => {
      const note = document.getElementById('inputTomorrowNote').value.trim();
      const url = document.getElementById('inputTomorrowUrl').value.trim();
      state.tomorrowNote = note;
      state.tomorrowUrl = url;
      state.tomorrowNoteUpdatedAt = Date.now();
      if (state.sessionHistory && state.sessionHistory.length > 0 && state.sessionHistory[0].date === getTodayKey()) {
        state.sessionHistory[0].note = note;
      }
      saveState();
      renderAll();
      closeTomorrowModal();
      showToast('Tomorrow’s breadcrumb saved!');
    });
    document.getElementById('btnSkipTomorrow').addEventListener('click', closeTomorrowModal);

    // Edit Topic Link Modal
    document.getElementById('btnCloseEditTopic').addEventListener('click', closeEditTopicModal);
    document.getElementById('btnCancelEditTopic').addEventListener('click', closeEditTopicModal);
    document.getElementById('btnSaveEditTopic').addEventListener('click', () => {
      if (!editingTopicId) return;
      state.topicLinks[editingTopicId] = document.getElementById('inputEditTopicUrl').value.trim();
      saveState();
      closeEditTopicModal();
      renderAll();
      showToast('Study link updated!');
    });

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

    // Export / Import / Reset
    document.getElementById('btnExportJson').addEventListener('click', exportProgressJson);
    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      importProgressJson(e.target.files[0]);
      e.target.value = '';
    });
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
        else if (!document.getElementById('editTopicModal').classList.contains('hidden')) closeEditTopicModal();
        else if (!document.getElementById('googleSetupModal').classList.contains('hidden')) closeGoogleSetupModal();
        else if (!document.getElementById('resetModal').classList.contains('hidden')) document.getElementById('resetModal').classList.add('hidden');
      }
    });
  }

  /* =======================================================================
     10. PWA INSTALL & SERVICE WORKER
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
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          reg.update().catch(() => {});
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                nw.postMessage('SKIP_WAITING');
                showToast('Updated to latest version!');
              }
            });
          });
        }).catch(() => {});
      });
    }

    // Flush any pending Google Drive sync on background / tab close
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && GoogleSync) {
        GoogleSync.flushPendingSync(() => state, (m) => applyMergedCloudState(m));
      }
    });
    window.addEventListener('pagehide', () => {
      if (GoogleSync) {
        GoogleSync.flushPendingSync(() => state, (m) => applyMergedCloudState(m));
      }
    });
  }

  window.__TRACKER_TEST__ = { computeHabitStats };

  applyTheme(state.theme);
  restoreTimerState();
  populatePhaseSelect();
  renderAll();
  switchView('today');
  bindEvents();
  initPWA();

  if (GoogleSync) {
    GoogleSync.subscribe(renderGoogleSyncUI);
    if (GoogleSync.getStatus().signedIn && navigator.onLine) {
      GoogleSync.syncNow(state, (m) => applyMergedCloudState(m));
    }
  }
})();
