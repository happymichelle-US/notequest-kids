// ─── Note pools (include octave in key: 'C4', 'G#3', etc.) ─────────────────
export const TREBLE_NATURALS    = ['C4','D4','E4','F4','G4','A4','B4'];
export const BASS_NATURALS      = ['C3','D3','E3','F3','G3','A3','B3'];
export const TREBLE_ACCIDENTALS = ['C#4','D#4','F#4','G#4','A#4'];
export const BASS_ACCIDENTALS   = ['C#3','D#3','F#3','G#3','A#3'];

export const ALL_NATURALS  = [...TREBLE_NATURALS, ...BASS_NATURALS];
export const ALL_WITH_ACC  = [...ALL_NATURALS, ...TREBLE_ACCIDENTALS, ...BASS_ACCIDENTALS];

// ─── Helpers ─────────────────────────────────────────────────────────────────
/** 'C#4' → base 'C#', octave 4 */
export const splitNote = (n) => ({ base: n.slice(0, -1), octave: parseInt(n.slice(-1)) });

/** 'C#4' → 'C♯'  (for display, no octave) */
export const displayNote = (n) => n.slice(0, -1).replace('#', '♯');

/** flat-name alias shown below sharp, e.g. C# → D♭ */
export const FLAT_NAME = {
  'C#': 'D♭', 'D#': 'E♭', 'F#': 'G♭', 'G#': 'A♭', 'A#': 'B♭',
};

// ─── Equal-temperament frequencies ───────────────────────────────────────────
export const NOTE_FREQUENCIES = {
  C3:130.81,'C#3':138.59,D3:146.83,'D#3':155.56,
  E3:164.81, F3:174.61,'F#3':185.00, G3:196.00,
  'G#3':207.65,A3:220.00,'A#3':233.08,B3:246.94,
  C4:261.63,'C#4':277.18,D4:293.66,'D#4':311.13,
  E4:329.63, F4:349.23,'F#4':369.99, G4:392.00,
  'G#4':415.30,A4:440.00,'A#4':466.16,B4:493.88,
  C5:523.25,'C#5':554.37,D5:587.33,'D#5':622.25,
  E5:659.25, F5:698.46,'F#5':739.99, G5:783.99,
};

export const getFrequency = (note, octave) =>
  NOTE_FREQUENCIES[`${note}${octave}`] ?? 440;

// ─── Staff geometry ───────────────────────────────────────────────────────────
const ST = 12; // half-step in px (line-to-adjacent-space distance)

// Treble clef: bottom line (E4) at SVG y = 126
const T1 = 126;
export const trebleNoteY = (pos) => T1 - pos * ST;
// pos: E4=0, F4=1, G4=2, A4=3, B4=4 | below: D4=-1, C4=-2

// Bass clef: bottom line (G2) at SVG y = 270
const B1 = 270;
export const bassNoteY = (pos) => B1 - pos * ST;
// pos: G2=0, A2=1, B2=2, C3=3, D3=4, E3=5, F3=6, G3=7, A3=8, B3=9

// Staff position tables
const TREBLE_POS = { C:-2, D:-1, E:0, F:1, G:2, A:3, B:4 };
const BASS_POS   = { C:3,  D:4,  E:5, F:6, G:7, A:8, B:9  };

export const getStaffPos = (noteWithOct) => {
  const { base, octave } = splitNote(noteWithOct);
  const letter = base.replace('#', '');
  if (octave >= 4) return { clef: 'treble', pos: TREBLE_POS[letter] ?? 0 };
  return               { clef: 'bass',   pos: BASS_POS[letter] ?? 4 };
};

// ─── Rainbow colors ───────────────────────────────────────────────────────────
export const NOTE_COLOR_HEX = {
  C:'#e11d48', D:'#ea580c', E:'#ca8a04', F:'#16a34a',
  G:'#2563eb', A:'#4f46e5', B:'#7c3aed',
};

// ─── Weighted random selection ────────────────────────────────────────────────
export const getWeightedNote = (noteStats, includeAccidentals, excludeNote = null) => {
  const pool = (includeAccidentals ? ALL_WITH_ACC : ALL_NATURALS)
    .filter(n => n !== excludeNote);

  const weights = pool.map(note => {
    const s = noteStats[note];
    if (!s || s.attempts < 3) return 3;
    const acc = s.correct / s.attempts;
    if (acc >= 0.85) return 1;
    if (acc >= 0.65) return 2;
    if (acc >= 0.40) return 4;
    return 6;
  });

  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
};

// 'mastered' | 'learning' | 'struggling' | 'new'
export const getNoteStatus = (stats) => {
  if (!stats || stats.attempts < 3) return 'new';
  const acc = stats.correct / stats.attempts;
  if (acc >= 0.85) return 'mastered';
  if (acc >= 0.55) return 'learning';
  return 'struggling';
};
