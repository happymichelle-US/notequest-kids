import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DIFFICULTY_CONFIG = {
  easy: {
    label: 'Easy',
    clefs: ['treble'],
    sessionLength: 10,
    timeLimit: null,
    hintsAllowed: true,
    trebleNotes: ['E4','F4','G4','A4','B4','C5','D5','E5','F5'],
    bassNotes: [],
    accidentals: false,
    unlockCriteria: null,
  },
  medium: {
    label: 'Medium',
    clefs: ['treble','bass'],
    sessionLength: 15,
    timeLimit: 15,
    timeLimitEnabled: false,
    hintsAllowed: true,
    trebleNotes: ['D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5','C4'],
    bassNotes: ['G2','A2','B2','C3','D3','E3','F3','G3','A3','C4'],
    accidentals: false,
    unlockCriteria: { level: 'easy', accuracy: 0.8, sessions: 3 },
  },
  hard: {
    label: 'Hard',
    clefs: ['treble','bass'],
    sessionLength: 20,
    timeLimit: 10,
    timeLimitEnabled: false,
    hintsAllowed: false,
    trebleNotes: ['B3','C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5','B5','C6','D6'],
    bassNotes: ['F1','G2','A2','B2','C3','D3','E3','F3','G3','A3','B3','C4','D4','E4'],
    accidentals: true,
    unlockCriteria: { level: 'medium', accuracy: 0.8, sessions: 3 },
  },
};

const ACCIDENTALS = ['#','b'];

const NOTE_ORDER = ['C','D','E','F','G','A','B'];

function noteToMidi(note) {
  const match = note.match(/^([A-G])(#|b)?(\d)$/);
  if (!match) return null;
  const [,letter, acc, octave] = match;
  const semitones = { C:0,D:2,E:4,F:5,G:7,A:9,B:11 };
  let s = semitones[letter] + parseInt(octave) * 12 + 12;
  if (acc === '#') s += 1;
  if (acc === 'b') s -= 1;
  return s;
}

function pickNote(level, errorWeights) {
  const config = DIFFICULTY_CONFIG[level];
  const clef = config.clefs[Math.floor(Math.random() * config.clefs.length)];
  const pool = clef === 'treble' ? [...config.trebleNotes] : [...config.bassNotes];

  // Add accidentals for hard
  let candidates = [];
  for (const n of pool) {
    candidates.push({ note: n, clef });
    if (config.accidentals && Math.random() < 0.3) {
      const acc = ACCIDENTALS[Math.floor(Math.random() * 2)];
      candidates.push({ note: n + acc, clef });
    }
  }

  // Weight by errors
  const weights = candidates.map(c => {
    const w = errorWeights[c.note] || 1;
    return w * 2 + 1;
  });
  const total = weights.reduce((a,b) => a+b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

const useStore = create(persist((set, get) => ({
  // Auth
  currentUser: null, // { id, name, avatar, pin, type: 'learner'|'parent' }
  profiles: [], // learner profiles

  // Session
  activeSession: null,
  /*
  activeSession: {
    level, questions: [{note, clef, answered, correct, assisted, attempts}],
    currentIndex, paused, startTime
  }
  */

  // Progress per learner
  progress: {}, // learnerId -> { sessions:[], errorWeights:{note->count}, consecutiveCorrect:{note->count}, unlockedLevels:[] }

  // UI
  screen: 'login', // login | home | session | feedback | summary | progress | settings
  feedbackState: null, // { correct, retry, showCorrectKey }

  setScreen: (screen) => set({ screen }),

  login: (profile) => {
    set({ currentUser: profile, screen: 'home' });
  },

  logout: () => set({ currentUser: null, screen: 'login' }),

  addProfile: (profile) => {
    const id = Date.now().toString();
    const p = { ...profile, id, type: 'learner' };
    set(s => ({ profiles: [...s.profiles, p] }));
    return p;
  },

  getProgress: (learnerId) => {
    return get().progress[learnerId] || { sessions: [], errorWeights: {}, consecutiveCorrect: {}, unlockedLevels: ['easy'] };
  },

  startSession: (level) => {
    const { currentUser, getProgress } = get();
    const prog = getProgress(currentUser.id);
    const config = DIFFICULTY_CONFIG[level];
    const questions = [];
    for (let i = 0; i < config.sessionLength; i++) {
      const { note, clef } = pickNote(level, prog.errorWeights);
      questions.push({ note, clef, answered: false, correct: null, assisted: false, attempts: 0 });
    }
    set({
      activeSession: { level, questions, currentIndex: 0, paused: false, startTime: Date.now() },
      screen: 'session',
      feedbackState: null,
    });
  },

  answerQuestion: (inputNote) => {
    const { activeSession, currentUser } = get();
    if (!activeSession) return;
    const q = activeSession.questions[activeSession.currentIndex];
    if (q.answered) return;

    // Normalize note comparison (strip accidentals from note names for exact matching)
    const correct = inputNote === q.note;
    const newAttempts = q.attempts + 1;

    if (correct) {
      const updatedQ = { ...q, answered: true, correct: true, attempts: newAttempts };
      const updatedQs = [...activeSession.questions];
      updatedQs[activeSession.currentIndex] = updatedQ;
      set({
        activeSession: { ...activeSession, questions: updatedQs },
        feedbackState: { correct: true, retry: false, showCorrectKey: false },
      });
    } else if (newAttempts === 1) {
      // First wrong - allow retry
      const updatedQ = { ...q, attempts: newAttempts };
      const updatedQs = [...activeSession.questions];
      updatedQs[activeSession.currentIndex] = updatedQ;
      set({
        activeSession: { ...activeSession, questions: updatedQs },
        feedbackState: { correct: false, retry: true, showCorrectKey: false },
      });
    } else {
      // Second wrong - show correct key and advance
      const updatedQ = { ...q, answered: true, correct: false, attempts: newAttempts };
      const updatedQs = [...activeSession.questions];
      updatedQs[activeSession.currentIndex] = updatedQ;
      set({
        activeSession: { ...activeSession, questions: updatedQs },
        feedbackState: { correct: false, retry: false, showCorrectKey: true },
      });
    }

    // Save progress after each answer
    if (correct || newAttempts >= 2) {
      get().saveProgress();
    }
  },

  nextQuestion: () => {
    const { activeSession } = get();
    if (!activeSession) return;
    const nextIndex = activeSession.currentIndex + 1;
    if (nextIndex >= activeSession.questions.length) {
      // End session
      get().endSession();
    } else {
      set({
        activeSession: { ...activeSession, currentIndex: nextIndex },
        feedbackState: null,
      });
    }
  },

  endSession: () => {
    const { activeSession, currentUser } = get();
    if (!activeSession) return;
    get().saveProgress(true);
    set({ screen: 'summary' });
  },

  saveProgress: (sessionComplete = false) => {
    const { activeSession, currentUser, progress } = get();
    if (!activeSession || !currentUser) return;

    const prog = progress[currentUser.id] || { sessions: [], errorWeights: {}, consecutiveCorrect: {}, unlockedLevels: ['easy'] };

    // Update error weights and consecutive correct
    const newWeights = { ...prog.errorWeights };
    const newConsec = { ...prog.consecutiveCorrect };

    for (const q of activeSession.questions) {
      if (!q.answered) continue;
      if (!q.correct) {
        newWeights[q.note] = (newWeights[q.note] || 0) + 1;
        newConsec[q.note] = 0;
      } else {
        newConsec[q.note] = (newConsec[q.note] || 0) + 1;
        if (newConsec[q.note] >= 3) {
          // Mastered - reduce weight
          newWeights[q.note] = Math.max(0, (newWeights[q.note] || 0) - 1);
        }
      }
    }

    let newSessions = prog.sessions;
    let newUnlocked = [...prog.unlockedLevels];

    if (sessionComplete) {
      const answered = activeSession.questions.filter(q => q.answered);
      const correct = answered.filter(q => q.correct).length;
      const accuracy = answered.length ? correct / answered.length : 0;
      const session = {
        id: Date.now(),
        level: activeSession.level,
        date: new Date().toISOString(),
        total: answered.length,
        correct,
        accuracy,
        questions: activeSession.questions,
      };
      newSessions = [...prog.sessions, session];

      // Check unlock criteria
      const checkUnlock = (targetLevel, sourceLevel) => {
        if (!newUnlocked.includes(targetLevel)) {
          const recentSessions = newSessions.filter(s => s.level === sourceLevel).slice(-3);
          if (recentSessions.length >= 3 && recentSessions.every(s => s.accuracy >= 0.8)) {
            newUnlocked.push(targetLevel);
          }
        }
      };
      checkUnlock('medium', 'easy');
      checkUnlock('hard', 'medium');
    }

    set({
      progress: {
        ...progress,
        [currentUser.id]: { sessions: newSessions, errorWeights: newWeights, consecutiveCorrect: newConsec, unlockedLevels: newUnlocked },
      }
    });
  },

  pauseSession: () => {
    const { activeSession } = get();
    if (activeSession) set({ activeSession: { ...activeSession, paused: true } });
  },

  resumeSession: () => {
    const { activeSession } = get();
    if (activeSession) set({ activeSession: { ...activeSession, paused: false } });
  },

  getDifficultyConfig: () => DIFFICULTY_CONFIG,
  noteToMidi,
}), { name: 'notequest-store' }));

export { DIFFICULTY_CONFIG, noteToMidi };
export default useStore;
