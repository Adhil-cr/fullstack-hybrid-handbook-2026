/* =========================================================================
   Cadence — 66-Day System
   Clear Guided Today Flow + Prev/Next Topic Stepping + Full Undo Support
   ========================================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'cadence_2026_v7';
  const LEGACY_KEYS = [
    'cadence_2026_v6',
    'hybrid_handbook_2026_v5',
    'hybrid_handbook_2026_v4',
    'hybrid_handbook_2026_v3',
    'hybrid_handbook_2026_v2'
  ];
  const TIMER_STORAGE_KEY = 'cadence_timer_v2';

  const { HTML5_DAYS = [], HTML5_PROJECTS = [], PHASES = [], TOPICS = [] } = window.HANDBOOK_DATA;
  const GoogleSync = window.GoogleCloudSync;

  /* =======================================================================
     1. INLINE LUCIDE-STYLE SVG ICONS (2px STROKE, ZERO EMOJIS)
     ======================================================================= */
  const ICONS = {
    sun: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    moon: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    volOn: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volOff: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
  };

  /* =======================================================================
     2. DATE & DUAL-TRACK "NEVER MISS TWICE" HABIT ENGINE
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
    const isProtected = (val) => val === 'full' || val === 'sprint' || val === 'delivery';
    const todayDone = isProtected(log[todayKey]);

    let currentStreak = 0;
    let consecutiveMisses = 0;
    let graceActiveToday = false;
    let graceShieldsInStreak = 0;

    let cursor = todayKey;
    if (!todayDone) {
      const yesterday = addDays(todayKey, -1);
      if (yesterday >= start) {
        if (isProtected(log[yesterday])) {
          cursor = yesterday;
        } else {
          const twoDaysAgo = addDays(todayKey, -2);
          if (twoDaysAgo >= start && isProtected(log[twoDaysAgo])) {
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
      if (isProtected(log[cursor])) {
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
      if (isProtected(log[scan])) {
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
    const deliveryCount = values.filter((v) => v === 'delivery').length;

    return {
      currentStreak,
      bestStreak,
      graceActiveToday,
      graceShieldsInStreak,
      todayState: log[todayKey] || 'pending',
      fullCount,
      sprintCount,
      deliveryCount,
      totalDaysDone: fullCount + sprintCount + deliveryCount
    };
  }

  /* =======================================================================
     3. STATE MANAGEMENT & MIGRATION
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
      customTopics: [],
      topicLinks: {},
      topicRecall: {},
      hiddenTopics: {},
      dayGearByDate: {},
      sessionHistory: [],
      codingLog: {},
      workoutLog: {},
      habitLog: {},
      habitStartDate: today,
      tomorrowNote: '',
      tomorrowUrl: '',
      tomorrowNoteUpdatedAt: 0,
      activeDates: [],
      timerSessions: 0,
      beepEnabled: true,
      theme: getPreferredTheme(),
      lastLessonId: 'html5-d1',
      updatedAt: Date.now()
    };
  }

  function normalizeState(parsed) {
    const def = getDefaultState();
    const mastered = parsed.mastered || {};
    const codingLog =
      parsed.codingLog && typeof parsed.codingLog === 'object'
        ? { ...parsed.codingLog }
        : parsed.habitLog && typeof parsed.habitLog === 'object'
        ? { ...parsed.habitLog }
        : {};

    if (Object.keys(codingLog).length === 0 && Array.isArray(parsed.activeDates)) {
      parsed.activeDates.forEach((d) => {
        if (typeof d === 'string') codingLog[d] = 'sprint';
      });
    }

    const workoutLog = parsed.workoutLog && typeof parsed.workoutLog === 'object' ? { ...parsed.workoutLog } : {};
    const allDates = Array.from(new Set([...Object.keys(codingLog), ...Object.keys(workoutLog)])).sort();
    const inferredStart = allDates.length ? allDates[0] : def.habitStartDate;

    let lastLessonId = parsed.lastLessonId || 'html5-d1';
    if (lastLessonId === 'l-1' && !mastered['l-1']) {
      lastLessonId = 'html5-d1';
    }

    return {
      mastered,
      milestones: parsed.milestones || {},
      customTopics: Array.isArray(parsed.customTopics) ? parsed.customTopics : [],
      topicLinks: parsed.topicLinks && typeof parsed.topicLinks === 'object' ? parsed.topicLinks : {},
      topicRecall: parsed.topicRecall && typeof parsed.topicRecall === 'object' ? parsed.topicRecall : {},
      hiddenTopics: parsed.hiddenTopics || {},
      dayGearByDate: parsed.dayGearByDate && typeof parsed.dayGearByDate === 'object' ? parsed.dayGearByDate : {},
      sessionHistory: Array.isArray(parsed.sessionHistory) ? parsed.sessionHistory : [],
      codingLog,
      workoutLog,
      habitLog: codingLog,
      habitStartDate: parsed.habitStartDate || inferredStart,
      tomorrowNote: typeof parsed.tomorrowNote === 'string' ? parsed.tomorrowNote : '',
      tomorrowUrl: typeof parsed.tomorrowUrl === 'string' ? parsed.tomorrowUrl : '',
      tomorrowNoteUpdatedAt: Number(parsed.tomorrowNoteUpdatedAt) || 0,
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : Object.keys(codingLog).sort(),
      timerSessions: Number(parsed.timerSessions) || 0,
      beepEnabled: parsed.beepEnabled !== false,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : def.theme,
      lastLessonId,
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
  let statusFilter = 'all'; // Default to ALL so ticked items stay visible
  let sourceFilter = 'all';
  let gridMode = 'both';
  let editingTopicId = null;
  let todayDetailsOpen = false;
  const expandedTopicIds = {};

  // Session-local undo snapshots
  let lastCodingSnapshot = null;
  let lastWorkoutSnapshot = null;

  function saveState({ skipCloud = false } = {}) {
    state.habitLog = state.codingLog;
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
     4. UTILITIES & TOPIC LIST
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
    const enrich = (item, isCustom = false) => ({
      ...item,
      isCustom,
      url: state.topicLinks[item.id] !== undefined ? state.topicLinks[item.id] : (item.url || ''),
      recall: state.topicRecall[item.id] || ''
    });

    const days = HTML5_DAYS.filter((t) => !state.hiddenTopics[t.id]).map((t) => enrich(t, false));
    const projects = HTML5_PROJECTS.filter((t) => !state.hiddenTopics[t.id]).map((t) => enrich(t, false));
    const upcoming = TOPICS.filter((t) => !state.hiddenTopics[t.id]).map((t) => enrich(t, false));
    const custom = (state.customTopics || []).map((t) => enrich(t, true));

    return [...days, ...projects, ...custom, ...upcoming];
  }

  function getActiveTopic() {
    const all = getAllTopics();
    const pinned = all.find((t) => t.id === state.lastLessonId);
    if (pinned) return pinned;
    return all.find((t) => !state.mastered[t.id]) || all[0];
  }

  function stepTopic(delta) {
    const all = getAllTopics();
    const active = getActiveTopic();
    const idx = all.findIndex((t) => t.id === active.id);
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= all.length) return;
    state.lastLessonId = all[nextIdx].id;
    todayDetailsOpen = false;
    saveState();
    renderAll();
  }

  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#121212' : '#FAF3E1');
    const wrap = document.getElementById('themeIconWrap');
    if (wrap) wrap.innerHTML = next === 'dark' ? ICONS.sun : ICONS.moon;
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.theme);
    saveState();
    showToast(state.theme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
  }

  let toastTimer = null;
  let activeUndoHandler = null;
  function showToast(msg, undoFn = null) {
    const el = document.getElementById('toast');
    const undoBtn = document.getElementById('btnToastUndo');
    document.getElementById('toastText').textContent = msg;

    activeUndoHandler = typeof undoFn === 'function' ? undoFn : null;
    if (undoBtn) {
      undoBtn.classList.toggle('hidden', !activeUndoHandler);
    }

    el.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
    el.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
      el.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
      activeUndoHandler = null;
    }, activeUndoHandler ? 5000 : 2600);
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
        btnEl.textContent = 'Copied';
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

  function buildStudyDetailsHtml(topic) {
    const blocks = [];
    if (topic.deliverable) {
      blocks.push(`
        <div>
          <p class="font-mono text-[10px] font-bold uppercase nb-accent-text mb-1">Daily Deliverable</p>
          <p class="text-xs sm:text-sm font-semibold">${escapeHtml(topic.deliverable)}</p>
        </div>
      `);
    }
    if (Array.isArray(topic.theory) && topic.theory.length > 0) {
      blocks.push(`
        <div>
          <p class="font-mono text-[10px] font-bold uppercase nb-muted mb-1">Theory Topics</p>
          <ul class="list-disc list-inside space-y-1 text-xs leading-relaxed">
            ${topic.theory.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
        </div>
      `);
    }
    if (topic.exercise) {
      blocks.push(`
        <div class="p-2.5 rounded nb-page border-2 nb-border">
          <p class="font-mono text-[10px] font-bold uppercase nb-accent-text mb-0.5">Practical Lab</p>
          <p class="text-xs leading-relaxed">${escapeHtml(topic.exercise)}</p>
        </div>
      `);
    }
    if (Array.isArray(topic.errata) && topic.errata.length > 0) {
      blocks.push(`
        <div class="p-2.5 rounded nb-warning-tint">
          <p class="font-mono text-[10px] font-bold uppercase mb-0.5">Handbook Errata Fixes</p>
          <ul class="list-disc list-inside space-y-0.5 text-xs">
            ${topic.errata.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
        </div>
      `);
    }
    if (topic.recall && topic.recall.trim()) {
      blocks.push(`
        <div>
          <p class="font-mono text-[10px] font-bold uppercase nb-muted mb-0.5">Quick Recall Note</p>
          <p class="text-xs leading-relaxed">${escapeHtml(topic.recall)}</p>
        </div>
      `);
    }
    return blocks.join('');
  }

  /* =======================================================================
     5. 3-GEAR DAY SYSTEM
     ======================================================================= */
  const GEAR_META = {
    normal: {
      defaultMins: 45,
      hint: 'Normal Day: 5:40 PM 20m Workout + 6:45 PM 45-75m Study',
      primaryLabel: 'Mark Done & Log Today',
      primaryType: 'full',
      altLabel: 'Log 10m Sprint (keep topic open)',
      altType: 'sprint'
    },
    delivery: {
      defaultMins: 10,
      hint: 'Delivery Day (Home 8:00 PM): Workout Rest "D" + 10m Sprint',
      primaryLabel: 'Mark Done & Log 10m Sprint',
      primaryType: 'sprint',
      altLabel: 'Log Full Session instead',
      altType: 'full'
    },
    sunday: {
      defaultMins: 5,
      hint: 'Sunday Shift (9 AM-10 PM): Workout Rest "D" + 5m Pocket Review',
      primaryLabel: 'Mark Done & Log 5m Pocket',
      primaryType: 'sprint',
      altLabel: 'Log 10m Sprint instead',
      altType: 'sprint'
    }
  };

  function getTodayGear() {
    const todayKey = getTodayKey();
    if (state.dayGearByDate && state.dayGearByDate[todayKey]) {
      return state.dayGearByDate[todayKey];
    }
    return new Date().getDay() === 0 ? 'sunday' : 'normal';
  }

  function syncWorkoutForGear(gear) {
    const todayKey = getTodayKey();
    if (gear === 'delivery' || gear === 'sunday') {
      if (!state.workoutLog[todayKey]) {
        state.workoutLog[todayKey] = 'delivery';
        saveState();
      }
    } else if (state.workoutLog[todayKey] === 'delivery') {
      delete state.workoutLog[todayKey];
      saveState();
    }
  }

  function setTodayGear(gear) {
    if (!GEAR_META[gear]) return;
    const todayKey = getTodayKey();
    state.dayGearByDate[todayKey] = gear;
    syncWorkoutForGear(gear);
    if (!timerInterval) {
      timerMinutes = GEAR_META[gear].defaultMins;
      timerSecondsLeft = timerMinutes * 60;
      timerEndAt = null;
      saveTimerState();
    }
    saveState();
    renderTodayView();
  }

  /* =======================================================================
     6. TIMERS (CONTEXT-AWARE CODING TIMER + 20M WORKOUT COUNTDOWN)
     ======================================================================= */
  let timerMinutes = GEAR_META[getTodayGear()].defaultMins;
  let timerSecondsLeft = timerMinutes * 60;
  let timerEndAt = null;
  let timerInterval = null;

  let workoutSecondsLeft = 20 * 60;
  let workoutInterval = null;

  function saveTimerState() {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify({
        running: Boolean(timerInterval),
        presetMins: timerMinutes,
        remainingSecs: timerSecondsLeft,
        endAt: timerEndAt
      }));
    } catch {
      // Ignore storage quota
    }
  }

  function restoreTimerState() {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      timerMinutes = Number(saved.presetMins) || GEAR_META[getTodayGear()].defaultMins;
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
      // Ignore corrupt timer
    }
  }

  function updateTimerUI() {
    const m = String(Math.floor(timerSecondsLeft / 60)).padStart(2, '0');
    const s = String(timerSecondsLeft % 60).padStart(2, '0');
    document.getElementById('timerClock').textContent = `${m}:${s}`;
    document.getElementById('btnTimerToggle').textContent = timerInterval ? 'Pause' : 'Start';
    document.getElementById('timerBeepIconWrap').innerHTML = state.beepEnabled ? ICONS.volOn : ICONS.volOff;

    document.querySelectorAll('.js-timer-preset').forEach((btn) => {
      const mins = Number(btn.dataset.mins);
      btn.className = mins === timerMinutes
        ? 'js-timer-preset px-2.5 py-1 rounded border-2 nb-cta font-mono text-[11px] font-bold cursor-pointer'
        : 'js-timer-preset px-2.5 py-1 rounded border-2 nb-border nb-page font-mono text-[11px] font-bold cursor-pointer';
    });

    const wM = String(Math.floor(workoutSecondsLeft / 60)).padStart(2, '0');
    const wS = String(workoutSecondsLeft % 60).padStart(2, '0');
    const wBtn = document.getElementById('btnWorkoutTimerToggle');
    if (wBtn) {
      wBtn.textContent = workoutInterval ? `Pause ${wM}:${wS}` : `${wM}:${wS} Timer`;
    }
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
        showToast('Timer finished — tap Mark Done below to log today');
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

  function toggleWorkoutTimer() {
    if (workoutInterval) {
      clearInterval(workoutInterval);
      workoutInterval = null;
      updateTimerUI();
      return;
    }
    workoutInterval = setInterval(() => {
      workoutSecondsLeft--;
      updateTimerUI();
      if (workoutSecondsLeft <= 0) {
        clearInterval(workoutInterval);
        workoutInterval = null;
        workoutSecondsLeft = 20 * 60;
        playCompletionBeep();
        showToast('20m Workout complete');
        updateTimerUI();
      }
    }, 1000);
    updateTimerUI();
  }

  /* =======================================================================
     7. GOOGLE LOGIN & SETTINGS SYNC UI
     ======================================================================= */
  function renderGoogleSyncUI(status) {
    const dot = document.getElementById('navGoogleDot');
    const label = document.getElementById('navGoogleLabel');
    const panel = document.getElementById('settingsGooglePanel');

    let statusText = 'Local';
    let dotClass = 'bg-amber-500';
    if (status.signedIn && status.syncStatus === 'synced') {
      statusText = 'Synced';
      dotClass = 'bg-emerald-500';
    } else if (status.syncStatus === 'syncing') {
      statusText = 'Syncing';
      dotClass = 'bg-sky-500';
    } else if (status.profile && !status.signedIn) {
      statusText = 'Reconnect';
      dotClass = 'bg-amber-500';
    } else if (status.syncStatus === 'error') {
      statusText = 'Sync Err';
      dotClass = 'bg-red-500';
    }

    if (dot) dot.className = `w-2.5 h-2.5 rounded-full ${dotClass} shrink-0`;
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
            <button type="button" class="js-google-action min-h-[40px] px-3 rounded nb-cta font-mono text-xs font-bold cursor-pointer">
              ${status.signedIn ? 'Sync Now' : 'Reconnect'}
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
            <p class="font-display font-bold text-sm">Google Drive Sync</p>
            <p class="font-mono text-xs nb-muted mt-0.5">Save your 66-day grids, HTML5 progress, and recall notes privately.</p>
          </div>
          <button type="button" class="js-google-action min-h-[42px] px-4 rounded nb-cta nb-hard-cta font-mono text-xs font-bold cursor-pointer shrink-0">
            Sign in with Google
          </button>
        </div>
      `;
    }
  }

  async function handleGoogleAction() {
    if (!GoogleSync) return;
    const status = GoogleSync.getStatus();
    if (!status.configured) {
      openSettingsModal();
      showToast('Paste your Google Client ID in Settings first.');
      return;
    }

    if (status.signedIn) {
      showToast('Syncing with Google Drive...');
      const merged = await GoogleSync.syncNow(state, (m) => applyMergedCloudState(m));
      if (merged) showToast('Synced to Google Drive');
      return;
    }

    try {
      showToast('Opening Google Sign-In...');
      await GoogleSync.signIn({
        prompt: status.profile ? '' : 'consent',
        localState: state,
        onSynced: (merged, profile) => {
          applyMergedCloudState(merged);
          showToast(`Signed in as ${profile.name}`);
        }
      });
    } catch (err) {
      const msg = err && err.message ? err.message : 'Sign-in cancelled';
      if (msg === 'NO_CLIENT_ID') openSettingsModal();
      else if (msg === 'GIS_NOT_LOADED') showToast('Google Sign-In unavailable offline.');
      else showToast(`Google Login: ${msg}`);
    }
  }

  function openSettingsModal() {
    if (GoogleSync) {
      document.getElementById('inputGoogleClientId').value = GoogleSync.getClientId();
      renderGoogleSyncUI(GoogleSync.getStatus());
    }
    document.getElementById('settingsModal').classList.remove('hidden');
  }

  function closeSettingsModal() {
    document.getElementById('settingsModal').classList.add('hidden');
  }

  /* =======================================================================
     8. NAVIGATION & DYNAMIC GUIDED TODAY VIEW
     ======================================================================= */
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
      btn.classList.toggle('nb-accent-text', btn.dataset.view === viewName);
    });

    if (viewName === 'tracker') renderTrackerView();
    if (viewName === 'habit') renderHabitView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderTodayView() {
    const todayKey = getTodayKey();
    const gear = getTodayGear();
    syncWorkoutForGear(gear);

    const codingStats = computeHabitStats(state.codingLog, state.habitStartDate, todayKey);
    const workoutStats = computeHabitStats(state.workoutLog, state.habitStartDate, todayKey);
    const html5Done = HTML5_DAYS.filter((d) => state.mastered[d.id]).length;
    const allTopics = getAllTopics();
    const active = getActiveTopic();
    const activeIdx = active ? allTopics.findIndex((t) => t.id === active.id) : 0;

    // Minimal Top Strip
    document.getElementById('stripDate').textContent = todayKey;
    document.getElementById('stripCourseProgress').textContent = `HTML5 ${html5Done}/${HTML5_DAYS.length}`;
    document.getElementById('stripCodingStreak').textContent = `Code ${codingStats.currentStreak}d`;
    document.getElementById('stripWorkoutStreak').textContent = `Workout ${workoutStats.currentStreak}d`;

    const shieldTag = document.getElementById('stripShieldTag');
    if (codingStats.graceActiveToday || workoutStats.graceActiveToday) {
      shieldTag.classList.remove('hidden');
      shieldTag.textContent = 'Grace Shield Active';
    } else {
      shieldTag.classList.add('hidden');
    }

    // 3-Gear Switcher
    document.querySelectorAll('.js-gear-btn').forEach((btn) => {
      const isActive = btn.dataset.gear === gear;
      btn.className = isActive
        ? 'js-gear-btn min-h-[42px] px-2 py-1.5 rounded font-mono text-[11px] sm:text-xs font-bold nb-cta cursor-pointer transition-colors text-center'
        : 'js-gear-btn min-h-[42px] px-2 py-1.5 rounded font-mono text-[11px] sm:text-xs font-bold nb-elevated cursor-pointer transition-colors text-center';
    });
    const meta = GEAR_META[gear];
    document.getElementById('gearScheduleHint').textContent = meta.hint;

    // Active Study Card + Prev/Next controls
    document.getElementById('btnPrevTopic').disabled = activeIdx <= 0;
    document.getElementById('btnNextTopic').disabled = activeIdx < 0 || activeIdx >= allTopics.length - 1;

    if (active) {
      const isDone = Boolean(state.mastered[active.id]);
      const isHtml5Day = active.phaseId === 'html5-course';
      const isHtml5Proj = active.phaseId === 'html5-projects';
      const phase = PHASES.find((p) => p.id === active.phaseId);

      document.getElementById('todayPhaseBadge').textContent = isHtml5Day
        ? `HTML5 • ${active.dayLabel.toUpperCase()} OF ${HTML5_DAYS.length}`
        : isHtml5Proj
        ? 'HTML5 PROJECT'
        : phase
        ? phase.badge
        : 'CUSTOM';

      document.getElementById('todayTopicStatusPill').classList.toggle('hidden', !isDone);
      document.getElementById('todaySourceBadge').textContent = active.handbookRef || active.source || 'Study';
      document.getElementById('todayTopicTitle').textContent = active.title;

      const delivEl = document.getElementById('todayDeliverableText');
      if (active.deliverable) {
        delivEl.classList.remove('hidden');
        delivEl.textContent = `Deliverable: ${active.deliverable}`;
      } else {
        delivEl.classList.add('hidden');
      }

      // Details Drawer
      const detailsWrap = document.getElementById('todayDetailsWrap');
      const detailsPanel = document.getElementById('todayStudyDetails');
      const detailsBtn = document.getElementById('btnToggleStudyDetails');
      const detailsHtml = buildStudyDetailsHtml(active);
      if (detailsHtml) {
        detailsWrap.classList.remove('hidden');
        detailsPanel.innerHTML = detailsHtml;
        detailsPanel.classList.toggle('hidden', !todayDetailsOpen);
        detailsBtn.textContent = todayDetailsOpen ? 'Hide Theory & Lab ▴' : 'Show Theory & Lab ▾';
      } else {
        detailsWrap.classList.add('hidden');
      }

      // Link
      const linkEl = document.getElementById('todayTopicLink');
      const cleanUrl = safeUrl(active.url);
      if (cleanUrl) {
        linkEl.href = cleanUrl;
        linkEl.classList.remove('hidden');
        linkEl.textContent = `Open ${active.source || 'Docs'}`;
      } else {
        linkEl.classList.add('hidden');
      }

      // Pocket Review Card
      const pocketCard = document.getElementById('pocketReviewCard');
      const showPocket = gear === 'delivery' || gear === 'sunday';
      pocketCard.classList.toggle('hidden', !showPocket);
      if (showPocket) {
        const recallText = active.recall && active.recall.trim()
          ? active.recall.trim()
          : active.deliverable
          ? `Recall key concepts & deliverable: ${active.deliverable}`
          : 'Recall 2 key concepts from this topic before opening docs.';
        document.getElementById('pocketRecallDisplay').textContent = recallText;
        document.getElementById('inputPocketRecall').value = active.recall || '';
      }

      // Dynamic Primary CTA & Undo
      const primaryBtn = document.getElementById('btnPrimaryCodingLog');
      const undoTopicBtn = document.getElementById('btnUndoActiveTopic');
      const nextTopic = activeIdx < allTopics.length - 1 ? allTopics[activeIdx + 1] : null;

      if (isDone) {
        undoTopicBtn.classList.remove('hidden');
        if (nextTopic) {
          primaryBtn.textContent = `Go to Next: ${nextTopic.dayLabel || nextTopic.title.slice(0, 24)} →`;
          primaryBtn.disabled = false;
        } else {
          primaryBtn.textContent = 'All Topics Completed';
          primaryBtn.disabled = true;
        }
      } else {
        undoTopicBtn.classList.add('hidden');
        primaryBtn.disabled = false;
        primaryBtn.textContent = gear === 'normal' && isHtml5Day
          ? `Mark ${active.dayLabel} Done & Log Today`
          : meta.primaryLabel;
      }

      document.getElementById('btnAltCodingLog').textContent = meta.altLabel;
    }

    // Dynamic Today Coding Status Row + Undo
    const codingToday = state.codingLog[todayKey];
    const statusRow = document.getElementById('todayCodingStatusRow');
    if (codingToday) {
      statusRow.classList.remove('hidden');
      document.getElementById('todayCodingDoneNote').textContent =
        codingToday === 'full' ? 'Today logged: Full Session' : 'Today logged: Sprint';
    } else {
      statusRow.classList.add('hidden');
    }

    // Non-blocking Next Session Cue
    document.getElementById('todayBreadcrumbText').textContent =
      state.tomorrowNote && state.tomorrowNote.trim()
        ? state.tomorrowNote.trim()
        : 'Optional: add a 1-line note for where to start next time.';

    const bcLink = document.getElementById('todayBreadcrumbLink');
    const cleanBcUrl = safeUrl(state.tomorrowUrl);
    if (cleanBcUrl) {
      bcLink.href = cleanBcUrl;
      bcLink.classList.remove('hidden');
    } else {
      bcLink.classList.add('hidden');
    }

    // Step 2: Today's Workout (with Dynamic Undo!)
    const workoutToday = state.workoutLog[todayKey];
    const wBadge = document.getElementById('workoutStatusBadge');
    const wNormal = document.getElementById('workoutNormalActions');
    const wLogged = document.getElementById('workoutLoggedBanner');
    const wLoggedText = document.getElementById('workoutLoggedText');
    const wDeliv = document.getElementById('workoutDeliveryInfo');

    if (workoutToday === 'full' || workoutToday === 'sprint') {
      wNormal.classList.add('hidden');
      wDeliv.classList.add('hidden');
      wLogged.classList.remove('hidden');
      wLoggedText.textContent = workoutToday === 'full' ? 'Logged today: 20m Workout' : 'Logged today: 5m Floor Reset';
      wBadge.className = 'px-2 py-0.5 rounded font-mono text-[10px] font-bold nb-success-tint';
      wBadge.textContent = workoutToday === 'full' ? '20m Done' : '5m Reset';
    } else if (gear === 'delivery' || gear === 'sunday') {
      wNormal.classList.add('hidden');
      wLogged.classList.add('hidden');
      wDeliv.classList.remove('hidden');
      wBadge.className = 'px-2 py-0.5 rounded font-mono text-[10px] font-bold nb-ink-panel';
      wBadge.textContent = 'Rest (D)';
    } else {
      wNormal.classList.remove('hidden');
      wLogged.classList.add('hidden');
      wDeliv.classList.add('hidden');
      wBadge.className = 'px-2 py-0.5 rounded font-mono text-[10px] font-bold nb-elevated';
      wBadge.textContent = 'Pending';
    }

    updateTimerUI();
  }

  function completeCurrentTopicAndLog(type) {
    const todayKey = getTodayKey();
    const active = getActiveTopic();
    if (!active) return;

    // Save undo snapshot
    lastCodingSnapshot = {
      topicId: active.id,
      wasMastered: Boolean(state.mastered[active.id]),
      prevCodingLog: state.codingLog[todayKey],
      hadActiveDate: state.activeDates.includes(todayKey),
      prevHistoryLen: (state.sessionHistory || []).length
    };

    state.mastered[active.id] = true;

    const existing = state.codingLog[todayKey];
    if (type === 'full' || !existing) {
      state.codingLog[todayKey] = type;
    }
    if (!state.activeDates.includes(todayKey)) {
      state.activeDates.push(todayKey);
      state.activeDates.sort();
    }

    const gear = getTodayGear();
    const defaultMin = type === 'full' ? 45 : gear === 'sunday' ? 5 : 10;
    const elapsedMins = Math.max(defaultMin, Math.round((timerMinutes * 60 - timerSecondsLeft) / 60));

    state.sessionHistory = [
      {
        id: `code-${todayKey}-${Date.now()}`,
        date: todayKey,
        track: 'coding',
        type,
        durationMins: elapsedMins,
        topicId: active.id,
        topicTitle: active.title,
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

    showToast(`Completed ${active.dayLabel || active.title}`, undoLastCodingAction);
  }

  function logSprintOnly(type) {
    const todayKey = getTodayKey();
    const active = getActiveTopic();

    lastCodingSnapshot = {
      topicId: active ? active.id : null,
      wasMastered: active ? Boolean(state.mastered[active.id]) : false,
      prevCodingLog: state.codingLog[todayKey],
      hadActiveDate: state.activeDates.includes(todayKey),
      prevHistoryLen: (state.sessionHistory || []).length
    };

    const existing = state.codingLog[todayKey];
    if (type === 'full' || !existing) {
      state.codingLog[todayKey] = type;
    }
    if (!state.activeDates.includes(todayKey)) {
      state.activeDates.push(todayKey);
      state.activeDates.sort();
    }

    state.sessionHistory = [
      {
        id: `code-${todayKey}-${Date.now()}`,
        date: todayKey,
        track: 'coding',
        type,
        durationMins: type === 'full' ? 45 : 10,
        topicId: active ? active.id : '',
        topicTitle: active ? active.title : 'Coding Sprint',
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

    showToast('Today’s coding session logged', undoTodayCodingLog);
  }

  function undoLastCodingAction() {
    const todayKey = getTodayKey();
    if (!lastCodingSnapshot) return;
    const snap = lastCodingSnapshot;
    lastCodingSnapshot = null;

    if (snap.topicId) {
      if (snap.wasMastered) state.mastered[snap.topicId] = true;
      else delete state.mastered[snap.topicId];
    }
    if (snap.prevCodingLog) state.codingLog[todayKey] = snap.prevCodingLog;
    else delete state.codingLog[todayKey];

    if (!snap.hadActiveDate) {
      state.activeDates = state.activeDates.filter((d) => d !== todayKey);
    }
    if (state.sessionHistory && state.sessionHistory.length > snap.prevHistoryLen) {
      state.sessionHistory = state.sessionHistory.slice(1);
    }

    saveState();
    renderAll();
    showToast('Action undone');
  }

  function undoActiveTopicDone() {
    const active = getActiveTopic();
    if (!active || !state.mastered[active.id]) return;
    delete state.mastered[active.id];
    saveState();
    renderAll();
    showToast(`Marked ${active.dayLabel || active.title} as To Do`);
  }

  function undoTodayCodingLog() {
    const todayKey = getTodayKey();
    if (!state.codingLog[todayKey]) return;
    delete state.codingLog[todayKey];
    state.activeDates = state.activeDates.filter((d) => d !== todayKey);
    if (state.sessionHistory && state.sessionHistory.length > 0 && state.sessionHistory[0].date === todayKey && state.sessionHistory[0].track === 'coding') {
      state.sessionHistory = state.sessionHistory.slice(1);
    }
    saveState();
    renderAll();
    showToast('Today’s coding log removed');
  }

  function logWorkoutSession(type) {
    const todayKey = getTodayKey();
    lastWorkoutSnapshot = {
      prevState: state.workoutLog[todayKey],
      prevHistoryLen: (state.sessionHistory || []).length
    };

    state.workoutLog[todayKey] = type;

    if (workoutInterval) {
      clearInterval(workoutInterval);
      workoutInterval = null;
      workoutSecondsLeft = 20 * 60;
    }

    state.sessionHistory = [
      {
        id: `work-${todayKey}-${Date.now()}`,
        date: todayKey,
        track: 'workout',
        type,
        durationMins: type === 'full' ? 20 : 5,
        topicTitle: type === 'full' ? '20m Workout' : '5m Floor Reset',
        note: '',
        ts: Date.now()
      },
      ...(state.sessionHistory || [])
    ].slice(0, 30);

    saveState();
    renderAll();
    showToast(type === 'full' ? '20m Workout logged' : '5m Floor Reset logged', undoTodayWorkout);
  }

  function undoTodayWorkout() {
    const todayKey = getTodayKey();
    const gear = getTodayGear();
    if (lastWorkoutSnapshot && lastWorkoutSnapshot.prevState) {
      state.workoutLog[todayKey] = lastWorkoutSnapshot.prevState;
    } else if (gear === 'delivery' || gear === 'sunday') {
      state.workoutLog[todayKey] = 'delivery';
    } else {
      delete state.workoutLog[todayKey];
    }
    lastWorkoutSnapshot = null;

    if (state.sessionHistory && state.sessionHistory.length > 0 && state.sessionHistory[0].date === todayKey && state.sessionHistory[0].track === 'workout') {
      state.sessionHistory = state.sessionHistory.slice(1);
    }
    saveState();
    renderAll();
    showToast('Workout log undone');
  }

  /* =======================================================================
     9. COURSE TRACKER VIEW (NON-VANISHING + SIMPLE 2-BUTTON ROWS)
     ======================================================================= */
  function populatePhaseSelect() {
    const sel = document.getElementById('selectNewPhase');
    if (!sel) return;
    const options = [
      '<option value="html5-course">COURSE 1: HTML5 Mastery (Days 1-7)</option>',
      '<option value="html5-projects">HTML5 Practice Projects</option>',
      ...PHASES.map((p) => `<option value="${p.id}">${p.badge}: ${escapeHtml(p.title)}</option>`)
    ];
    sel.innerHTML = options.join('');
  }

  function topicMatches(topic, q) {
    const done = Boolean(state.mastered[topic.id]);
    if (statusFilter === 'done' && !done) return false;
    if (statusFilter === 'pending' && done) return false;
    if (sourceFilter !== 'all' && topic.source !== sourceFilter) return false;
    if (!q) return true;
    const needle = q.toLowerCase();
    return (
      topic.title.toLowerCase().includes(needle) ||
      (topic.deliverable || '').toLowerCase().includes(needle) ||
      (topic.source || '').toLowerCase().includes(needle) ||
      (topic.recall || '').toLowerCase().includes(needle)
    );
  }

  function renderTopicRowHtml(item, q) {
    const done = Boolean(state.mastered[item.id]);
    const isPinned = state.lastLessonId === item.id;
    const link = safeUrl(item.url);
    const detailsHtml = buildStudyDetailsHtml(item);
    const isExpanded = Boolean(expandedTopicIds[item.id]);

    return `
      <div class="nb-elevated rounded p-3 space-y-2.5 ${done ? 'opacity-85' : ''}">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <label class="flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer">
            <input type="checkbox" class="custom-check mt-0.5 js-topic-check" data-topic-id="${escapeHtml(item.id)}" ${done ? 'checked' : ''} />
            <div class="min-w-0 space-y-1">
              <p class="text-sm font-semibold leading-snug ${done ? 'line-through opacity-70' : ''}">
                ${item.dayLabel ? `<span class="font-mono text-xs nb-accent-text mr-1">${escapeHtml(item.dayLabel)}:</span>` : ''}
                ${highlightText(item.title, q)}
              </p>
              ${item.deliverable ? `<p class="text-xs nb-muted leading-snug">${highlightText(item.deliverable, q)}</p>` : ''}
              <div class="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                <span class="px-1.5 py-0.5 rounded nb-card">${escapeHtml(item.handbookRef || item.source || 'Study')}</span>
                ${done ? '<span class="px-1.5 py-0.5 rounded nb-success-tint">Done</span>' : ''}
                ${isPinned ? '<span class="px-1.5 py-0.5 rounded nb-cta">On Today</span>' : ''}
              </div>
            </div>
          </label>

          <div class="flex flex-wrap items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
            <button type="button" data-expand-topic="${escapeHtml(item.id)}" class="js-expand-topic min-h-[34px] px-2.5 py-1 rounded nb-page border-2 nb-border font-mono text-[11px] font-bold cursor-pointer">
              ${isExpanded ? 'Hide ▴' : 'Details ▾'}
            </button>
            <button type="button" data-pin-topic="${escapeHtml(item.id)}" class="js-pin-topic min-h-[34px] px-2.5 py-1 rounded ${isPinned ? 'nb-cta' : 'nb-page border-2 nb-border'} font-mono text-[11px] font-bold cursor-pointer">
              ${isPinned ? 'On Today' : 'Study Today'}
            </button>
          </div>
        </div>

        ${
          isExpanded
            ? `<div class="pt-2.5 border-t-2 nb-border-soft space-y-2.5 text-xs">
                 ${detailsHtml || '<p class="nb-muted">No extra notes yet.</p>'}
                 <div class="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] font-bold">
                   ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded nb-cta">Open ${escapeHtml(item.source || 'Docs')}</a>` : ''}
                   <button type="button" data-edit-topic="${escapeHtml(item.id)}" class="js-edit-topic px-2.5 py-1 rounded nb-card cursor-pointer">Edit Link &amp; Note</button>
                   ${item.isCustom ? `<button type="button" data-del-topic="${escapeHtml(item.id)}" class="js-del-topic px-2.5 py-1 rounded nb-danger-tint cursor-pointer ml-auto">Delete</button>` : ''}
                 </div>
               </div>`
            : ''
        }
      </div>
    `;
  }

  function renderTrackerView() {
    const all = getAllTopics();
    const html5DaysDone = HTML5_DAYS.filter((d) => state.mastered[d.id]).length;
    const html5ProjDone = HTML5_PROJECTS.filter((p) => state.mastered[p.id]).length;
    const upcomingDone = TOPICS.filter((t) => state.mastered[t.id]).length;
    const pct = Math.round(((html5DaysDone + html5ProjDone) / (HTML5_DAYS.length + HTML5_PROJECTS.length)) * 100);

    document.getElementById('trackerProgressLine').textContent =
      `HTML5: ${html5DaysDone}/${HTML5_DAYS.length} Days • Projects: ${html5ProjDone}/${HTML5_PROJECTS.length}`;
    document.getElementById('trackerProgressPct').textContent = `${pct}%`;
    document.getElementById('trackerProgressBar').style.width = `${pct}%`;
    document.getElementById('upcomingSummaryCount').textContent = `${upcomingDone}/${TOPICS.length}`;

    document.querySelectorAll('.js-status-tab').forEach((btn) => {
      const active = btn.dataset.status === statusFilter;
      btn.className = active
        ? 'js-status-tab px-3 py-1.5 rounded font-mono text-xs font-bold nb-cta cursor-pointer'
        : 'js-status-tab px-3 py-1.5 rounded font-mono text-xs font-bold nb-page cursor-pointer';
    });

    const q = searchQuery.trim();
    let totalShown = 0;

    const html5Days = all.filter((t) => t.phaseId === 'html5-course' && topicMatches(t, q));
    const html5Projs = all.filter((t) => t.phaseId === 'html5-projects' && topicMatches(t, q));
    totalShown += html5Days.length + html5Projs.length;

    const html5Blocks = [];
    if (html5Days.length > 0) {
      html5Blocks.push(`
        <section class="nb-card rounded-md p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded nb-cta font-mono text-[10px] font-bold shrink-0">COURSE 1</span>
              <h3 class="font-display font-bold text-base sm:text-lg truncate">HTML5 Mastery (7-Day Roadmap)</h3>
            </div>
            <span class="font-mono text-xs font-bold nb-elevated px-2 py-0.5 rounded shrink-0">${html5DaysDone}/${HTML5_DAYS.length}</span>
          </div>
          <div class="space-y-2">${html5Days.map((item) => renderTopicRowHtml(item, q)).join('')}</div>
        </section>
      `);
    }

    if (html5Projs.length > 0) {
      html5Blocks.push(`
        <section class="nb-card rounded-md p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded nb-ink-panel font-mono text-[10px] font-bold shrink-0">PROJECTS</span>
              <h3 class="font-display font-bold text-base sm:text-lg truncate">HTML-Only Practice Projects (roadmap.sh)</h3>
            </div>
            <span class="font-mono text-xs font-bold nb-elevated px-2 py-0.5 rounded shrink-0">${html5ProjDone}/${HTML5_PROJECTS.length}</span>
          </div>
          <div class="space-y-2">${html5Projs.map((item) => renderTopicRowHtml(item, q)).join('')}</div>
        </section>
      `);
    }

    document.getElementById('html5CourseContainer').innerHTML = html5Blocks.join('');

    const upcomingHtml = PHASES.map((phase) => {
      const items = all.filter((t) => t.phaseId === phase.id && topicMatches(t, q));
      if (items.length === 0) return '';
      totalShown += items.length;

      const phaseAll = all.filter((t) => t.phaseId === phase.id);
      const phaseDone = phaseAll.filter((t) => state.mastered[t.id]).length;
      const mDone = Boolean(state.milestones[phase.id]);

      return `
        <section class="nb-elevated rounded-md p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded nb-ink-panel font-mono text-[10px] font-bold shrink-0">${phase.badge}</span>
              <h4 class="font-display font-bold text-sm sm:text-base truncate">${escapeHtml(phase.title)}</h4>
            </div>
            <span class="font-mono text-xs font-bold nb-card px-2 py-0.5 rounded shrink-0">${phaseDone}/${phaseAll.length}</span>
          </div>

          <div class="space-y-2">${items.map((item) => renderTopicRowHtml(item, q)).join('')}</div>

          <label class="flex items-center gap-2.5 pt-2 border-t-2 nb-border-soft cursor-pointer">
            <input type="checkbox" class="custom-check js-milestone-check" data-phase-id="${phase.id}" ${mDone ? 'checked' : ''} />
            <span class="font-mono text-xs font-bold ${mDone ? 'line-through opacity-60' : 'nb-accent-text'}">
              Milestone: ${escapeHtml(phase.milestone)}
            </span>
          </label>
        </section>
      `;
    }).join('');

    document.getElementById('upcomingTracksContainer').innerHTML = upcomingHtml;
    document.getElementById('upcomingTracksWrap').classList.toggle('hidden', !upcomingHtml);
    document.getElementById('trackerEmpty').classList.toggle('hidden', totalShown > 0);
  }

  /* =======================================================================
     10. DUAL 66-DAY HABIT GRIDS & PRINTABLE WALL SHEET
     ======================================================================= */
  function buildGridCellsHtml(log, startKey, todayKey, trackLabel) {
    const cells = [];
    for (let i = 0; i < 66; i++) {
      const dateKey = addDays(startKey, i);
      const entry = log[dateKey];
      const isToday = dateKey === todayKey;
      const isFuture = dateKey > todayKey;

      let cls = 'habit-missed';
      let mark = String(i + 1);
      let label = 'Missed';

      if (entry === 'full') {
        cls = 'habit-full';
        label = 'Full (X)';
      } else if (entry === 'sprint') {
        cls = 'habit-sprint';
        label = 'Sprint (/)';
      } else if (entry === 'delivery') {
        cls = 'habit-delivery';
        mark = 'D';
        label = 'Delivery Shift (D)';
      } else if (isFuture) {
        cls = 'habit-future';
        label = 'Upcoming';
      } else if (!isToday) {
        const prev = log[addDays(dateKey, -1)];
        const next = log[addDays(dateKey, 1)];
        const prevOk = prev === 'full' || prev === 'sprint' || prev === 'delivery';
        const nextOk = next === 'full' || next === 'sprint' || next === 'delivery' || isToday;
        if (prevOk && nextOk) {
          cls = 'habit-grace';
          label = 'Grace Shield';
        }
      } else {
        label = 'Today (Pending)';
      }

      cells.push(`
        <button
          type="button"
          data-track="${trackLabel}"
          data-day-num="${i + 1}"
          data-day-date="${dateKey}"
          data-day-label="${label}"
          class="js-habit-cell habit-cell ${cls} ${isToday ? 'habit-today' : ''} flex items-center justify-center font-mono text-[10px] font-bold cursor-pointer"
          title="${trackLabel} Day ${i + 1} (${dateKey}): ${label}"
        >
          <span class="${entry === 'full' ? 'text-white' : entry === 'delivery' ? 'font-bold' : 'opacity-75'}">${mark}</span>
        </button>
      `);
    }
    return cells.join('');
  }

  function renderPrintableWallSheet() {
    const todayKey = getTodayKey();
    const startKey = state.habitStartDate || todayKey;
    const sheet = document.getElementById('printableWallSheet');
    if (!sheet) return;

    const buildPrintRow = (log) => {
      const out = [];
      for (let i = 0; i < 66; i++) {
        const dateKey = addDays(startKey, i);
        const val = log[dateKey];
        const mark = val === 'full' ? 'X' : val === 'sprint' ? '/' : val === 'delivery' ? 'D' : '';
        out.push(`
          <div class="wall-cell">
            <span class="wall-cell-num">${i + 1}</span>
            <span class="wall-cell-mark">${mark || '&nbsp;'}</span>
          </div>
        `);
      }
      return out.join('');
    };

    sheet.innerHTML = `
      <div style="font-family: Inter, sans-serif; padding: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div>
            <strong style="font-family: 'Space Grotesk', sans-serif; font-size: 20px; letter-spacing: 0.04em;">CADENCE — 66-DAY WALL SHEET</strong>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 11px; margin-left: 12px;">START: ${escapeHtml(startKey)}</span>
          </div>
          <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700;">
            LEGEND: [X] FULL &nbsp;|&nbsp; [/] SPRINT &nbsp;|&nbsp; [D] DELIVERY SHIFT
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <p style="font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; margin: 0 0 6px 0;">
            WORKOUT (MON-SAT 5:40 PM • 20M FULL [X] / 5M RESET [/] / DELIVERY [D])
          </p>
          <div class="wall-grid">${buildPrintRow(state.workoutLog)}</div>
        </div>

        <div style="margin-bottom: 12px;">
          <p style="font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; margin: 0 0 6px 0;">
            FULL-STACK CODING (45-75M FULL [X] / 10M DELIVERY OR 5M POCKET [/])
          </p>
          <div class="wall-grid">${buildPrintRow(state.codingLog)}</div>
        </div>

        <p style="font-family: 'JetBrains Mono', monospace; font-size: 10px; border-top: 1px solid #000; padding-top: 6px;">
          RULE: NEVER MISS TWICE. ONE MISSED DAY = GRACE SHIELD. TWO CONSECUTIVE MISSES = RESET.
        </p>
      </div>
    `;
  }

  function renderHabitView() {
    const todayKey = getTodayKey();
    const startKey = state.habitStartDate || todayKey;
    const codingStats = computeHabitStats(state.codingLog, startKey, todayKey);
    const workoutStats = computeHabitStats(state.workoutLog, startKey, todayKey);

    document.querySelectorAll('.js-grid-tab').forEach((btn) => {
      const active = btn.dataset.grid === gridMode;
      btn.className = active
        ? 'js-grid-tab px-3 py-1.5 rounded font-mono text-xs font-bold nb-cta cursor-pointer'
        : 'js-grid-tab px-3 py-1.5 rounded font-mono text-xs font-bold nb-page cursor-pointer';
    });

    document.getElementById('codingGridSection').classList.toggle('hidden', gridMode === 'workout');
    document.getElementById('workoutGridSection').classList.toggle('hidden', gridMode === 'coding');

    document.getElementById('codingGridStats').textContent =
      `${codingStats.currentStreak}d streak • ${codingStats.fullCount}X / ${codingStats.sprintCount}/`;
    document.getElementById('workoutGridStats').textContent =
      `${workoutStats.currentStreak}d streak • ${workoutStats.fullCount}X / ${workoutStats.sprintCount}/ / ${workoutStats.deliveryCount}D`;

    document.getElementById('codingGrid66').innerHTML = buildGridCellsHtml(state.codingLog, startKey, todayKey, 'Coding');
    document.getElementById('workoutGrid66').innerHTML = buildGridCellsHtml(state.workoutLog, startKey, todayKey, 'Workout');

    document.querySelectorAll('.js-habit-cell').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('habitCellInspector').textContent =
          `${btn.dataset.track} Day ${btn.dataset.dayNum} (${btn.dataset.dayDate}) — ${btn.dataset.dayLabel}`;
      });
    });

    const histEl = document.getElementById('sessionHistoryList');
    const hist = (state.sessionHistory || []).slice(0, 12);
    if (hist.length === 0) {
      histEl.innerHTML = '<p class="text-xs font-mono nb-muted">No sessions logged yet.</p>';
    } else {
      histEl.innerHTML = hist.map((s) => `
        <div class="nb-elevated rounded px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs">
          <div class="min-w-0 space-y-0.5">
            <div>
              <span class="font-mono font-bold nb-muted mr-2">${escapeHtml(s.date)}</span>
              <span class="font-semibold">${escapeHtml(s.topicTitle || 'Session')}</span>
              ${s.durationMins ? `<span class="font-mono text-[10px] nb-muted ml-1">(${s.durationMins}m)</span>` : ''}
            </div>
            ${s.note ? `<p class="font-mono text-[11px] nb-muted truncate">${escapeHtml(s.note)}</p>` : ''}
          </div>
          <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${s.type === 'full' ? 'nb-cta' : 'nb-card'}">
            ${s.track === 'workout' ? (s.type === 'full' ? 'WORK 20M' : 'RESET 5M') : (s.type === 'full' ? 'FULL' : 'SPRINT')}
          </span>
        </div>
      `).join('');
    }

    renderPrintableWallSheet();
  }

  /* =======================================================================
     11. MODALS, EXPORT/IMPORT & EVENT BINDING
     ======================================================================= */
  function openTomorrowModal() {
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
    document.getElementById('inputEditTopicRecall').value = topic.recall || '';
    document.getElementById('editTopicModal').classList.remove('hidden');
    setTimeout(() => document.getElementById('inputEditTopicUrl').focus(), 40);
  }

  function closeEditTopicModal() {
    editingTopicId = null;
    document.getElementById('editTopicModal').classList.add('hidden');
  }

  function exportProgressJson() {
    const payload = {
      app: 'Cadence — 66-Day System',
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cadence-66day-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup exported');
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
        showToast('Backup imported');
      } catch {
        showToast('Invalid JSON backup file');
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
    // Toast Undo
    document.getElementById('btnToastUndo').addEventListener('click', () => {
      if (typeof activeUndoHandler === 'function') {
        const fn = activeUndoHandler;
        activeUndoHandler = null;
        document.getElementById('toast').classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
        fn();
      }
    });

    // 3-Tab Nav
    document.querySelectorAll('.js-nav-tab, .js-mobile-nav').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('btnThemeToggle').addEventListener('click', toggleTheme);
    document.getElementById('btnOpenSettings').addEventListener('click', openSettingsModal);
    document.getElementById('btnCloseSettings').addEventListener('click', closeSettingsModal);
    document.getElementById('btnHeaderSync').addEventListener('click', () => {
      if (GoogleSync && GoogleSync.getStatus().signedIn) handleGoogleAction();
      else openSettingsModal();
    });

    // 3-Gear Switcher
    document.querySelectorAll('.js-gear-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTodayGear(btn.dataset.gear));
    });

    // Direct Prev / Next Topic Stepping on Today
    document.getElementById('btnPrevTopic').addEventListener('click', () => stepTopic(-1));
    document.getElementById('btnNextTopic').addEventListener('click', () => stepTopic(1));

    // Today Controls
    document.getElementById('btnEditBreadcrumb').addEventListener('click', openTomorrowModal);
    document.getElementById('btnEditTodayTopic').addEventListener('click', () => {
      const active = getActiveTopic();
      if (active) openEditTopicModal(active.id);
    });
    document.getElementById('btnToggleStudyDetails').addEventListener('click', () => {
      todayDetailsOpen = !todayDetailsOpen;
      renderTodayView();
    });

    // Pocket Review Inline Edit
    document.getElementById('btnTogglePocketEdit').addEventListener('click', () => {
      document.getElementById('pocketEditWrap').classList.toggle('hidden');
    });
    document.getElementById('btnSavePocketRecall').addEventListener('click', () => {
      const active = getActiveTopic();
      if (!active) return;
      state.topicRecall[active.id] = document.getElementById('inputPocketRecall').value.trim();
      saveState();
      document.getElementById('pocketEditWrap').classList.add('hidden');
      renderTodayView();
      showToast('Recall note saved');
    });

    // Coding Timer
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
        stopTimer();
        timerMinutes = mins;
        timerSecondsLeft = mins * 60;
        saveTimerState();
        updateTimerUI();
      });
    });

    // Primary Dynamic Study CTA (Mark Done & Log OR Go to Next Topic)
    document.getElementById('btnPrimaryCodingLog').addEventListener('click', () => {
      const active = getActiveTopic();
      if (!active) return;
      if (state.mastered[active.id]) {
        stepTopic(1);
      } else {
        completeCurrentTopicAndLog(GEAR_META[getTodayGear()].primaryType);
      }
    });
    document.getElementById('btnAltCodingLog').addEventListener('click', () => {
      logSprintOnly(GEAR_META[getTodayGear()].altType);
    });
    document.getElementById('btnUndoActiveTopic').addEventListener('click', undoActiveTopicDone);
    document.getElementById('btnUndoTodayCoding').addEventListener('click', undoTodayCodingLog);

    // Workout Strip + Undo
    document.getElementById('btnWorkoutFull').addEventListener('click', () => logWorkoutSession('full'));
    document.getElementById('btnWorkoutReset').addEventListener('click', () => logWorkoutSession('sprint'));
    document.getElementById('btnWorkoutTimerToggle').addEventListener('click', toggleWorkoutTimer);
    document.getElementById('btnOverrideWorkout').addEventListener('click', () => logWorkoutSession('full'));
    document.getElementById('btnUndoWorkout').addEventListener('click', undoTodayWorkout);

    // Tracker Add Form & Filters
    document.getElementById('btnToggleAddTopic').addEventListener('click', () => {
      const panel = document.getElementById('addTopicPanel');
      panel.classList.toggle('hidden');
      if (!panel.classList.contains('hidden')) {
        document.getElementById('inputNewTitle').focus();
      }
    });

    document.getElementById('addTopicPanel').addEventListener('submit', (e) => {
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
      document.getElementById('addTopicPanel').classList.add('hidden');
      renderAll();
      showToast('Added & set on Today');
    });

    document.querySelectorAll('.js-status-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        statusFilter = btn.dataset.status;
        renderTrackerView();
      });
    });
    document.getElementById('trackerSourceFilter').addEventListener('change', (e) => {
      sourceFilter = e.target.value;
      renderTrackerView();
    });
    document.getElementById('trackerSearchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderTrackerView();
    });

    // Tracker Checkboxes with Undo Toast
    document.getElementById('view-tracker').addEventListener('change', (e) => {
      const topicChk = e.target.closest('.js-topic-check');
      if (topicChk) {
        const id = topicChk.dataset.topicId;
        const wasChecked = Boolean(state.mastered[id]);
        if (topicChk.checked) {
          state.mastered[id] = true;
        } else {
          delete state.mastered[id];
        }
        saveState();
        renderAll();
        showToast(topicChk.checked ? 'Topic marked Done' : 'Topic marked To Do', () => {
          if (wasChecked) state.mastered[id] = true;
          else delete state.mastered[id];
          saveState();
          renderAll();
          showToast('Checkbox undone');
        });
        return;
      }

      const mChk = e.target.closest('.js-milestone-check');
      if (mChk) {
        const pid = mChk.dataset.phaseId;
        const wasDone = Boolean(state.milestones[pid]);
        if (mChk.checked) state.milestones[pid] = true;
        else delete state.milestones[pid];
        saveState();
        renderTrackerView();
        showToast(mChk.checked ? 'Milestone shipped' : 'Milestone unchecked', () => {
          if (wasDone) state.milestones[pid] = true;
          else delete state.milestones[pid];
          saveState();
          renderTrackerView();
        });
      }
    });

    // Grid View Mode & Print Wall Sheet
    document.querySelectorAll('.js-grid-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        gridMode = btn.dataset.grid;
        renderHabitView();
      });
    });
    document.getElementById('btnPrintWallSheet').addEventListener('click', () => {
      renderPrintableWallSheet();
      window.print();
    });

    // Delegated Clicks
    document.addEventListener('click', (e) => {
      const expBtn = e.target.closest('.js-expand-topic');
      if (expBtn) {
        const id = expBtn.dataset.expandTopic;
        expandedTopicIds[id] = !expandedTopicIds[id];
        renderTrackerView();
        return;
      }

      const pinBtn = e.target.closest('.js-pin-topic');
      if (pinBtn) {
        state.lastLessonId = pinBtn.dataset.pinTopic;
        todayDetailsOpen = false;
        saveState();
        renderAll();
        switchView('today');
        showToast('Loaded on Today');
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
        const removedItem = (state.customTopics || []).find((t) => t.id === id);
        const wasMastered = Boolean(state.mastered[id]);
        const prevLink = state.topicLinks[id];
        const prevRecall = state.topicRecall[id];

        state.customTopics = (state.customTopics || []).filter((t) => t.id !== id);
        delete state.mastered[id];
        delete state.topicLinks[id];
        delete state.topicRecall[id];
        saveState();
        renderAll();

        showToast('Custom item deleted', () => {
          if (removedItem) state.customTopics.push(removedItem);
          if (wasMastered) state.mastered[id] = true;
          if (prevLink) state.topicLinks[id] = prevLink;
          if (prevRecall) state.topicRecall[id] = prevRecall;
          saveState();
          renderAll();
          showToast('Item restored');
        });
        return;
      }

      if (e.target.closest('.js-google-action')) {
        handleGoogleAction();
        return;
      }

      if (e.target.closest('.js-google-signout') && GoogleSync) {
        GoogleSync.signOut();
        showToast('Signed out of Google');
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
      showToast('Note saved');
    });
    document.getElementById('btnSkipTomorrow').addEventListener('click', closeTomorrowModal);

    // Edit Topic Link + Recall Modal
    document.getElementById('btnCloseEditTopic').addEventListener('click', closeEditTopicModal);
    document.getElementById('btnCancelEditTopic').addEventListener('click', closeEditTopicModal);
    document.getElementById('btnSaveEditTopic').addEventListener('click', () => {
      if (!editingTopicId) return;
      state.topicLinks[editingTopicId] = document.getElementById('inputEditTopicUrl').value.trim();
      state.topicRecall[editingTopicId] = document.getElementById('inputEditTopicRecall').value.trim();
      saveState();
      closeEditTopicModal();
      renderAll();
      showToast('Topic updated');
    });

    // Settings Modal
    document.getElementById('btnCopyOrigin').addEventListener('click', (e) => {
      copyToClipboard(window.location.origin, e.currentTarget);
    });
    document.getElementById('btnSaveClientId').addEventListener('click', () => {
      const val = document.getElementById('inputGoogleClientId').value.trim();
      if (!val || !val.includes('.apps.googleusercontent.com')) {
        showToast('Enter valid *.apps.googleusercontent.com Client ID');
        return;
      }
      if (GoogleSync) GoogleSync.setClientId(val);
      showToast('Client ID saved');
    });

    document.getElementById('btnExportJson').addEventListener('click', exportProgressJson);
    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      importProgressJson(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('btnOpenReset').addEventListener('click', () => {
      closeSettingsModal();
      document.getElementById('resetModal').classList.remove('hidden');
    });
    document.getElementById('btnCancelReset').addEventListener('click', () => {
      document.getElementById('resetModal').classList.add('hidden');
    });
    document.getElementById('btnCancelResetX').addEventListener('click', () => {
      document.getElementById('resetModal').classList.add('hidden');
    });
    document.getElementById('btnConfirmReset').addEventListener('click', () => {
      const backupBeforeReset = JSON.parse(JSON.stringify(state));
      const currentTheme = state.theme;
      state = getDefaultState();
      state.theme = currentTheme;
      saveState();
      renderAll();
      document.getElementById('resetModal').classList.add('hidden');
      showToast('All local progress cleared', () => {
        state = normalizeState(backupBeforeReset);
        saveState();
        applyTheme(state.theme);
        renderAll();
        showToast('Progress restored');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('tomorrowModal').classList.contains('hidden')) closeTomorrowModal();
        else if (!document.getElementById('editTopicModal').classList.contains('hidden')) closeEditTopicModal();
        else if (!document.getElementById('settingsModal').classList.contains('hidden')) closeSettingsModal();
        else if (!document.getElementById('resetModal').classList.contains('hidden')) document.getElementById('resetModal').classList.add('hidden');
      }
    });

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

  /* =======================================================================
     12. PWA INSTALL & SERVICE WORKER (AUTO-REFRESH ON NEW VERSION)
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
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          reg.update().catch(() => {});
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                nw.postMessage('SKIP_WAITING');
              }
            });
          });
        }).catch(() => {});
      });
    }
  }

  window.__CADENCE_TEST__ = { computeHabitStats, normalizeState };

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
