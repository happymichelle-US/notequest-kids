const KEYS = {
  SETTINGS: 'sightread_settings',
  NOTE_STATS: 'sightread_note_stats',
  ATTEMPTS: 'sightread_attempts',
};

const DEFAULT_SETTINGS = {
  playerName: '',
  includeAccidentals: false,
  soundEnabled: true,
  hintAfterWrong: 2,   // show hint after this many wrong tries
};

const safeGet = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...safeGet(KEYS.SETTINGS, {}) });
export const saveSettings = (s) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(s));

export const loadNoteStats = () => safeGet(KEYS.NOTE_STATS, {});
export const saveNoteStats = (s) => localStorage.setItem(KEYS.NOTE_STATS, JSON.stringify(s));

export const loadAttempts = () => safeGet(KEYS.ATTEMPTS, []);
export const saveAttempts = (a) => localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(a));

/** Record one attempt, updating noteStats and the attempts log. Returns updated noteStats. */
export const recordAttempt = (noteStats, attempts, note, correct) => {
  // Update per-note stats
  const newStats = { ...noteStats };
  if (!newStats[note]) newStats[note] = { attempts: 0, correct: 0, streak: 0 };
  const s = { ...newStats[note] };
  s.attempts++;
  if (correct) {
    s.correct++;
    s.streak = (s.streak || 0) + 1;
  } else {
    s.streak = 0;
  }
  s.lastSeen = Date.now();
  newStats[note] = s;
  saveNoteStats(newStats);

  // Append to rolling 30-day log
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const newAttempts = [
    ...attempts.filter(a => a.timestamp > cutoff),
    { note, correct, timestamp: Date.now() },
  ];
  saveAttempts(newAttempts);

  return { newStats, newAttempts };
};

export const resetAllData = () => {
  localStorage.removeItem(KEYS.NOTE_STATS);
  localStorage.removeItem(KEYS.ATTEMPTS);
};
