import { useMemo } from 'react';

// Staff drawing constants
const LINE_SPACING = 14;
const STAFF_TOP = 60;
const CLEF_X = 30;
const NOTE_X = 160;

// Note positions relative to the staff (in line-spacing units from middle line)
// Treble clef: middle line = B4. Lines from bottom: E4,G4,B4,D5,F5
// Steps below/above: each step = 0.5 line-spacing
// Treble clef: middle line (pos=0) = B4
// Lines bottom→top: E4(2), G4(1), B4(0), D5(-1), F5(-2)
const TREBLE_POSITIONS = {
  'B3': 3.5,  // space below 1st ledger line below
  'C4': 3,    // 1st ledger line below
  'D4': 2.5,  // space below bottom line
  'E4': 2,    // bottom line
  'F4': 1.5,
  'G4': 1,    // 2nd line
  'A4': 0.5,
  'B4': 0,    // middle line
  'C5': -0.5,
  'D5': -1,   // 4th line
  'E5': -1.5,
  'F5': -2,   // top line
  'G5': -2.5,
  'A5': -3,   // 1st ledger line above
  'B5': -3.5,
  'C6': -4,   // 2nd ledger line above
  'D6': -4.5,
};

// Bass clef: middle line (pos=0) = D3
// Lines bottom→top: G2(2), B2(1), D3(0), F3(-1), A3(-2)
const BASS_POSITIONS = {
  'E1': 4,
  'F1': 3.5,
  'G1': 3,    // would need 2 ledger lines below
  'A1': 2.5,
  'B1': 2,
  'C2': 1.5,  // would need 1 ledger line below
  'D2': 1,
  'E2': 0.5,
  'F2': 0,
  'G2': 2,    // bottom line
  'A2': 1.5,
  'B2': 1,    // 2nd line
  'C3': 0.5,
  'D3': 0,    // middle line
  'E3': -0.5,
  'F3': -1,   // 4th line
  'G3': -1.5,
  'A3': -2,   // top line
  'B3': -2.5,
  'C4': -3,   // 1st ledger line above (middle C)
  'D4': -3.5,
  'E4': -4,
};

function getNotePosition(noteName, clef) {
  // Strip accidentals for position lookup
  const base = noteName.replace(/[#b]/g, '');
  const positions = clef === 'treble' ? TREBLE_POSITIONS : BASS_POSITIONS;
  return positions[base] ?? 0;
}

function getMiddleLineY() {
  return STAFF_TOP + LINE_SPACING * 2;
}

function posToY(pos) {
  return getMiddleLineY() + pos * LINE_SPACING;
}

// Treble clef SVG path (simplified iconic representation)
function TrebleClef({ x, y }) {
  return (
    <text x={x} y={y + 38} fontSize="72" fontFamily="serif" fill="#1f2937" style={{ userSelect: 'none' }}>𝄞</text>
  );
}

function BassClef({ x, y }) {
  return (
    <text x={x} y={y + 22} fontSize="42" fontFamily="serif" fill="#1f2937" style={{ userSelect: 'none' }}>𝄢</text>
  );
}

export default function MusicStaff({ note, clef = 'treble', width = 360, height = 160 }) {
  const noteInfo = useMemo(() => {
    if (!note) return null;
    const match = note.match(/^([A-G])(#|b)?(\d)$/);
    if (!match) return null;
    const [, letter, acc, octave] = match;
    const baseName = letter + octave;
    const pos = getNotePosition(baseName, clef);
    const noteY = posToY(pos);
    const noteX = NOTE_X;

    // Ledger lines needed
    const middleLineY = getMiddleLineY();
    const bottomLineY = STAFF_TOP + LINE_SPACING * 4;
    const topLineY = STAFF_TOP;
    const ledgerLines = [];

    // Ledger lines below staff (every full line-spacing below bottom line)
    for (let ly = bottomLineY + LINE_SPACING; ly <= noteY + 2; ly += LINE_SPACING) {
      ledgerLines.push({ y: ly, type: 'below' });
    }
    // Ledger lines above staff
    for (let ly = topLineY - LINE_SPACING; ly >= noteY - 2; ly -= LINE_SPACING) {
      ledgerLines.push({ y: ly, type: 'above' });
    }

    return { noteX, noteY, acc, ledgerLines };
  }, [note, clef]);

  const staffLines = [0, 1, 2, 3, 4].map(i => STAFF_TOP + i * LINE_SPACING);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ background: 'white', borderRadius: 12, boxShadow: '0 2px 16px rgba(0,0,0,0.10)', display: 'block' }}
      role="img"
      aria-label={`Musical staff showing a note`}
    >
      {/* Staff lines */}
      {staffLines.map((y, i) => (
        <line key={i} x1={20} y1={y} x2={width - 20} y2={y} stroke="#374151" strokeWidth="1.5" />
      ))}

      {/* Clef */}
      {clef === 'treble'
        ? <TrebleClef x={CLEF_X - 10} y={STAFF_TOP} />
        : <BassClef x={CLEF_X - 4} y={STAFF_TOP} />
      }

      {/* Ledger lines */}
      {noteInfo?.ledgerLines.map((ll, i) => (
        <line key={i} x1={noteInfo.noteX - 18} y1={ll.y} x2={noteInfo.noteX + 18} y2={ll.y} stroke="#374151" strokeWidth="1.5" />
      ))}

      {/* Accidental */}
      {noteInfo?.acc && (
        <text
          x={noteInfo.noteX - 28}
          y={noteInfo.noteY + 6}
          fontSize="22"
          fontFamily="serif"
          fill="#1f2937"
          textAnchor="middle"
        >
          {noteInfo.acc === '#' ? '♯' : '♭'}
        </text>
      )}

      {/* Note head (filled ellipse) */}
      {noteInfo && (
        <ellipse
          cx={noteInfo.noteX}
          cy={noteInfo.noteY}
          rx={9}
          ry={7}
          fill="#1f2937"
          transform={`rotate(-15, ${noteInfo.noteX}, ${noteInfo.noteY})`}
        />
      )}

      {/* Note stem */}
      {noteInfo && (
        <line
          x1={noteInfo.noteX + 8}
          y1={noteInfo.noteY}
          x2={noteInfo.noteX + 8}
          y2={noteInfo.noteY - LINE_SPACING * 3.5}
          stroke="#1f2937"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}
