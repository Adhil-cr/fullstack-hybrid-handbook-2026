/* =========================================================================
   Google Identity Services (GIS) + Google Drive appDataFolder Cloud Sync
   Saves mastered lessons, 66-day habit log, tomorrow breadcrumb note,
   quiz passes, bookmarks, notes, and theme privately to Google Drive.
   ========================================================================= */

window.GoogleCloudSync = (function () {
  'use strict';

  const CLIENT_ID_STORAGE = 'hybrid_handbook_google_client_id';
  const PROFILE_STORAGE = 'hybrid_handbook_google_profile';
  const SESSION_STORAGE = 'hybrid_handbook_google_session';
  const SCOPES = [
    'https://www.googleapis.com/auth/drive.appdata',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email'
  ].join(' ');

  let accessToken = null;
  let tokenExpiresAt = 0;
  let driveFileId = null;
  let tokenClient = null;
  let initializedClientId = null;
  let syncStatus = 'idle'; // idle | syncing | synced | error | offline | reconnect
  let lastSyncedAt = null;
  let syncTimer = null;
  let hasPendingSync = false;

  function saveSession() {
    try {
      if (accessToken && tokenExpiresAt > Date.now() + 15000) {
        localStorage.setItem(SESSION_STORAGE, JSON.stringify({
          accessToken,
          tokenExpiresAt,
          driveFileId,
          lastSyncedAt
        }));
      } else {
        localStorage.removeItem(SESSION_STORAGE);
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  function restoreSession() {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s && s.accessToken && Number(s.tokenExpiresAt) > Date.now() + 20000) {
        accessToken = s.accessToken;
        tokenExpiresAt = Number(s.tokenExpiresAt);
        driveFileId = s.driveFileId || null;
        lastSyncedAt = s.lastSyncedAt || null;
        syncStatus = 'synced';
      } else {
        localStorage.removeItem(SESSION_STORAGE);
        if (getSavedProfile()) syncStatus = 'reconnect';
      }
    } catch {
      localStorage.removeItem(SESSION_STORAGE);
    }
  }

  const listeners = new Set();

  function notify() {
    const snapshot = getStatus();
    listeners.forEach((cb) => {
      try {
        cb(snapshot);
      } catch (e) {
        console.error('Sync listener error:', e);
      }
    });
  }

  function getClientId() {
    const override = localStorage.getItem(CLIENT_ID_STORAGE) || '';
    const fromConfig = (window.APP_CONFIG && window.APP_CONFIG.GOOGLE_CLIENT_ID) || '';
    return (override || fromConfig).trim();
  }

  function setClientId(clientId) {
    const cleaned = String(clientId || '').trim();
    if (cleaned) {
      localStorage.setItem(CLIENT_ID_STORAGE, cleaned);
    } else {
      localStorage.removeItem(CLIENT_ID_STORAGE);
    }
    tokenClient = null;
    initializedClientId = null;
    notify();
  }

  function getSavedProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveProfile(profile) {
    if (profile) {
      localStorage.setItem(PROFILE_STORAGE, JSON.stringify(profile));
    } else {
      localStorage.removeItem(PROFILE_STORAGE);
    }
  }

  function isSignedIn() {
    return Boolean(accessToken && Date.now() < tokenExpiresAt - 15000);
  }

  function getStatus() {
    return {
      configured: Boolean(getClientId()),
      clientId: getClientId(),
      signedIn: isSignedIn(),
      profile: getSavedProfile(),
      syncStatus,
      lastSyncedAt
    };
  }

  function subscribe(cb) {
    listeners.add(cb);
    cb(getStatus());
    return () => listeners.delete(cb);
  }

  function isGisReady() {
    return Boolean(window.google && window.google.accounts && window.google.accounts.oauth2);
  }

  function loadGisScript() {
    if (isGisReady()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (!existing) {
        existing = document.createElement('script');
        existing.src = 'https://accounts.google.com/gsi/client';
        existing.async = true;
        existing.defer = true;
        document.head.appendChild(existing);
      }

      const started = Date.now();
      const poll = setInterval(() => {
        if (isGisReady()) {
          clearInterval(poll);
          resolve();
        } else if (Date.now() - started > 7000) {
          clearInterval(poll);
          reject(new Error('GIS_NOT_LOADED'));
        }
      }, 100);
    });
  }

  function initClientIfNeeded(onTokenReceived, onError) {
    const clientId = getClientId();
    if (!clientId) throw new Error('NO_CLIENT_ID');
    if (!isGisReady()) throw new Error('GIS_NOT_LOADED');

    if (!tokenClient || initializedClientId !== clientId) {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPES,
        ux_mode: 'popup',
        callback: (resp) => {
          if (resp && resp.access_token) {
            accessToken = resp.access_token;
            const ttl = Number(resp.expires_in) || 3600;
            tokenExpiresAt = Date.now() + ttl * 1000;
            saveSession();
            onTokenReceived(resp);
          } else {
            onError(new Error((resp && (resp.error_description || resp.error)) || 'Authorization failed'));
          }
        },
        error_callback: (err) => {
          const code = (err && (err.type || err.message)) || 'Google popup closed';
          if (code === 'popup_failed_to_open') {
            onError(new Error('Browser blocked the Google sign-in popup. Allow popups and try again.'));
          } else {
            onError(new Error(code));
          }
        }
      });
      initializedClientId = clientId;
    }
  }

  async function fetchUserProfile() {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!res.ok) throw new Error('Failed to read Google profile');
    const data = await res.json();
    const profile = {
      name: data.name || data.email || 'Google User',
      email: data.email || '',
      picture: data.picture || ''
    };
    saveProfile(profile);
    return profile;
  }

  async function driveFetch(url, options = {}) {
    if (!isSignedIn()) {
      syncStatus = getSavedProfile() ? 'reconnect' : 'idle';
      notify();
      throw new Error('TOKEN_EXPIRED');
    }
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(options.headers || {})
      }
    });
    if (res.status === 401) {
      accessToken = null;
      tokenExpiresAt = 0;
      syncStatus = 'reconnect';
      saveSession();
      notify();
      throw new Error('TOKEN_EXPIRED');
    }
    return res;
  }

  async function findStateFile() {
    const filename = (window.APP_CONFIG && window.APP_CONFIG.DRIVE_STATE_FILENAME) || 'hybrid-handbook-state-v1.json';
    const q = encodeURIComponent(`name='${filename}' and trashed=false`);
    const url = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,name,modifiedTime)&pageSize=1`;
    const res = await driveFetch(url);
    if (!res.ok) throw new Error(`Drive search failed (${res.status})`);
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      driveFileId = data.files[0].id;
      return data.files[0];
    }
    return null;
  }

  async function downloadStateFile(fileId) {
    const res = await driveFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`);
    if (!res.ok) throw new Error(`Drive download failed (${res.status})`);
    return res.json();
  }

  async function uploadStateFile(stateObj) {
    const filename = (window.APP_CONFIG && window.APP_CONFIG.DRIVE_STATE_FILENAME) || 'hybrid-handbook-state-v1.json';
    const boundary = '-------hybridhandbook314159';
    const metadata = driveFileId
      ? { name: filename }
      : { name: filename, parents: ['appDataFolder'] };

    const body =
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: application/json\r\n\r\n` +
      `${JSON.stringify(stateObj)}\r\n` +
      `--${boundary}--`;

    const endpoint = driveFileId
      ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(driveFileId)}?uploadType=multipart`
      : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart`;

    const res = await driveFetch(endpoint, {
      method: driveFileId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': `multipart/related; boundary="${boundary}"` },
      body
    });

    if (!res.ok) throw new Error(`Drive upload failed (${res.status})`);
    const created = await res.json();
    if (created && created.id) {
      driveFileId = created.id;
      saveSession();
    }
    return created;
  }

  function mergeMapUnion(a = {}, b = {}) {
    const out = { ...a };
    Object.keys(b).forEach((k) => {
      if (b[k]) out[k] = true;
    });
    return out;
  }

  function mergeHabitLog(localLog = {}, remoteLog = {}) {
    const rank = { full: 3, sprint: 2, delivery: 1 };
    const merged = { ...localLog };
    Object.keys(remoteLog || {}).forEach((dateKey) => {
      const rVal = remoteLog[dateKey];
      const lVal = merged[dateKey];
      if (!lVal || (rank[rVal] || 0) > (rank[lVal] || 0)) {
        merged[dateKey] = rVal;
      }
    });
    return merged;
  }

  function mergeCustomTopics(localArr = [], remoteArr = []) {
    const byId = new Map();
    [...(Array.isArray(localArr) ? localArr : []), ...(Array.isArray(remoteArr) ? remoteArr : [])].forEach((item) => {
      if (item && item.id) byId.set(item.id, item);
    });
    return Array.from(byId.values());
  }

  function mergeSessionHistory(localArr = [], remoteArr = []) {
    const seen = new Map();
    [...(Array.isArray(localArr) ? localArr : []), ...(Array.isArray(remoteArr) ? remoteArr : [])].forEach((s) => {
      if (!s) return;
      const key = s.id || `${s.date}:${s.type}:${s.topicTitle || ''}`;
      seen.set(key, s);
    });
    return Array.from(seen.values())
      .sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0))
      .slice(0, 30);
  }

  function mergeStates(localState, remoteState) {
    if (!remoteState || typeof remoteState !== 'object') return localState;

    const mergedNotes = { ...(localState.notes || {}) };
    const mergedNoteTs = { ...(localState.noteUpdatedAt || {}) };
    const remoteNotes = remoteState.notes || {};
    const remoteNoteTs = remoteState.noteUpdatedAt || {};

    Object.keys(remoteNotes).forEach((lessonId) => {
      const rText = remoteNotes[lessonId];
      const lText = mergedNotes[lessonId];
      const rTime = Number(remoteNoteTs[lessonId]) || 0;
      const lTime = Number(mergedNoteTs[lessonId]) || 0;
      if (!lText || rTime > lTime) {
        mergedNotes[lessonId] = rText;
        mergedNoteTs[lessonId] = rTime;
      }
    });

    const dateSet = new Set([...(localState.activeDates || []), ...(remoteState.activeDates || [])]);
    const localUpdated = Number(localState.updatedAt) || 0;
    const remoteUpdated = Number(remoteState.updatedAt) || 0;
    const preferRemotePrefs = remoteUpdated > localUpdated;

    const localNoteTs = Number(localState.tomorrowNoteUpdatedAt) || 0;
    const remoteNoteTimestamp = Number(remoteState.tomorrowNoteUpdatedAt) || 0;
    const useRemoteTomorrow = remoteNoteTimestamp > localNoteTs;

    const mergedLinks = preferRemotePrefs
      ? { ...(localState.topicLinks || {}), ...(remoteState.topicLinks || {}) }
      : { ...(remoteState.topicLinks || {}), ...(localState.topicLinks || {}) };

    const mergedRecall = preferRemotePrefs
      ? { ...(localState.topicRecall || {}), ...(remoteState.topicRecall || {}) }
      : { ...(remoteState.topicRecall || {}), ...(localState.topicRecall || {}) };

    const mergedGears = preferRemotePrefs
      ? { ...(localState.dayGearByDate || {}), ...(remoteState.dayGearByDate || {}) }
      : { ...(remoteState.dayGearByDate || {}), ...(localState.dayGearByDate || {}) };

    const localCoding = localState.codingLog || localState.habitLog || {};
    const remoteCoding = remoteState.codingLog || remoteState.habitLog || {};
    const mergedCoding = mergeHabitLog(localCoding, remoteCoding);

    return {
      mastered: mergeMapUnion(localState.mastered, remoteState.mastered),
      milestones: mergeMapUnion(localState.milestones, remoteState.milestones),
      bookmarks: mergeMapUnion(localState.bookmarks, remoteState.bookmarks),
      stepChecks: mergeMapUnion(localState.stepChecks, remoteState.stepChecks),
      quizPassed: mergeMapUnion(localState.quizPassed, remoteState.quizPassed),
      hiddenTopics: mergeMapUnion(localState.hiddenTopics, remoteState.hiddenTopics),
      customTopics: mergeCustomTopics(localState.customTopics, remoteState.customTopics),
      topicLinks: mergedLinks,
      topicRecall: mergedRecall,
      dayGearByDate: mergedGears,
      sessionHistory: mergeSessionHistory(localState.sessionHistory, remoteState.sessionHistory),
      notes: mergedNotes,
      noteUpdatedAt: mergedNoteTs,
      codingLog: mergedCoding,
      workoutLog: mergeHabitLog(localState.workoutLog, remoteState.workoutLog),
      habitLog: mergedCoding,
      habitStartDate: localState.habitStartDate && remoteState.habitStartDate
        ? (localState.habitStartDate < remoteState.habitStartDate ? localState.habitStartDate : remoteState.habitStartDate)
        : (localState.habitStartDate || remoteState.habitStartDate),
      tomorrowNote: useRemoteTomorrow ? (remoteState.tomorrowNote || '') : (localState.tomorrowNote || ''),
      tomorrowUrl: useRemoteTomorrow ? (remoteState.tomorrowUrl || '') : (localState.tomorrowUrl || ''),
      tomorrowNoteUpdatedAt: Math.max(localNoteTs, remoteNoteTimestamp),
      activeDates: Array.from(dateSet).sort(),
      timerSessions: Math.max(Number(localState.timerSessions) || 0, Number(remoteState.timerSessions) || 0),
      beepEnabled: preferRemotePrefs ? remoteState.beepEnabled !== false : localState.beepEnabled !== false,
      theme: preferRemotePrefs && remoteState.theme ? remoteState.theme : localState.theme,
      lastLessonId: preferRemotePrefs && remoteState.lastLessonId ? remoteState.lastLessonId : localState.lastLessonId,
      updatedAt: Math.max(localUpdated, remoteUpdated, Date.now())
    };
  }

  async function signIn({ prompt = 'consent', localState, onSynced }) {
    if (!getClientId()) throw new Error('NO_CLIENT_ID');
    await loadGisScript();

    return new Promise((resolve, reject) => {
      try {
        initClientIfNeeded(
          async () => {
            try {
              syncStatus = 'syncing';
              notify();
              const profile = await fetchUserProfile();
              const existingFile = await findStateFile();
              let merged = localState;
              if (existingFile) {
                const remoteState = await downloadStateFile(existingFile.id);
                merged = mergeStates(localState, remoteState);
              }
              await uploadStateFile(merged);
              syncStatus = 'synced';
              lastSyncedAt = Date.now();
              hasPendingSync = false;
              saveSession();
              notify();
              if (typeof onSynced === 'function') onSynced(merged, profile);
              resolve({ state: merged, profile });
            } catch (err) {
              syncStatus = 'error';
              notify();
              reject(err);
            }
          },
          (err) => {
            syncStatus = getSavedProfile() ? 'reconnect' : 'idle';
            notify();
            reject(err);
          }
        );
        tokenClient.requestAccessToken({ prompt });
      } catch (err) {
        reject(err);
      }
    });
  }

  async function syncNow(localState, onMerged) {
    if (!navigator.onLine) {
      syncStatus = 'offline';
      notify();
      return null;
    }
    if (!isSignedIn()) {
      if (getSavedProfile()) {
        syncStatus = 'reconnect';
        notify();
      }
      return null;
    }
    try {
      syncStatus = 'syncing';
      notify();
      if (!driveFileId) {
        const existing = await findStateFile();
        if (existing) {
          const remoteState = await downloadStateFile(existing.id);
          const merged = mergeStates(localState, remoteState);
          await uploadStateFile(merged);
          syncStatus = 'synced';
          lastSyncedAt = Date.now();
          hasPendingSync = false;
          saveSession();
          notify();
          if (typeof onMerged === 'function') onMerged(merged);
          return merged;
        }
      }
      await uploadStateFile(localState);
      syncStatus = 'synced';
      lastSyncedAt = Date.now();
      hasPendingSync = false;
      saveSession();
      notify();
      return localState;
    } catch (err) {
      syncStatus = err && err.message === 'TOKEN_EXPIRED' ? 'reconnect' : 'error';
      notify();
      return null;
    }
  }

  function scheduleSync(getStateFn, onMerged) {
    if (!isSignedIn()) return;
    hasPendingSync = true;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncNow(getStateFn(), onMerged);
    }, 1500);
  }

  function flushPendingSync(getStateFn, onMerged) {
    if (!hasPendingSync || !isSignedIn()) return;
    clearTimeout(syncTimer);
    syncNow(getStateFn(), onMerged);
  }

  function signOut() {
    clearTimeout(syncTimer);
    hasPendingSync = false;
    const tokenToRevoke = accessToken;
    accessToken = null;
    tokenExpiresAt = 0;
    driveFileId = null;
    syncStatus = 'idle';
    lastSyncedAt = null;
    saveProfile(null);
    saveSession();
    if (tokenToRevoke && isGisReady()) {
      try {
        window.google.accounts.oauth2.revoke(tokenToRevoke, () => {});
      } catch {
        // Ignore revoke errors
      }
    }
    notify();
  }

  restoreSession();

  return {
    getClientId,
    setClientId,
    getStatus,
    subscribe,
    signIn,
    signOut,
    syncNow,
    scheduleSync,
    flushPendingSync
  };
})();
