import React from 'react';
import {
  getStaffPos, trebleNoteY, bassNoteY,
  NOTE_COLOR_HEX, displayNote, FLAT_NAME,
} from '../utils/notes';

// ─── Grand-staff geometry constants ─────────────────────────────────────────
const LS = 24;         // line spacing (px)
const STAFF_X1 = 78;   // staff lines start x
const STAFF_X2 = 380;  // staff lines end x
const NOTE_X   = 248;  // note head x
const NOTE_RX  = 13;   // note head horizontal radius
const NOTE_RY  = 9;    // note head vertical radius

// Treble staff line y positions (line 1 = E4 = y 126)
const T_LINE_Y = [126, 102, 78, 54, 30]; // index 0 = line 1 (bottom)
// Bass staff line y positions (line 1 = G2 = y 270)
const B_LINE_Y = [270, 246, 222, 198, 174]; // index 0 = line 1 (bottom)

const LINE_COLOR  = '#1e293b';
const CLEF_COLOR  = '#1e293b';

function StaffDisplay({ note, phase }) {
  const { clef, pos } = getStaffPos(note);
  const noteY   = clef === 'treble' ? trebleNoteY(pos) : bassNoteY(pos);
  const stemUp  = pos < 4;  // below middle line → stem rises

  // Base note letter for color lookup
  const baseLetter = note.replace(/[#\d]/g, '');
  const isAccidental = note.includes('#');
  const noteColor = NOTE_COLOR_HEX[baseLetter] ?? '#374151';

  // Feedback overrides
  const headColor =
    phase === 'correct' ? '#22c55e' :
    phase === 'wrong'   ? '#ef4444' :
    noteColor;

  // Ledger lines
  // Middle C (C4 / C#4) needs one ledger between the staves
  const needsMidC = note.startsWith('C4') || note.startsWith('C#4');
  // Notes in bass clef above top bass line that need ledger (B3 space — no ledger; nothing above for our range)
  // Notes in treble below line 1 that need a ledger line above the treble bottom (D4 = space, C4 = ledger)
  const trebleLedgerY = needsMidC ? trebleNoteY(-2) : null; // y = 150

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="0 0 400 310"
        className="w-full"
        style={{ maxWidth: 520, height: 'auto' }}
      >
        {/* ── Left barline connecting both staves ── */}
        <line
          x1={STAFF_X1} y1={T_LINE_Y[4]}
          x2={STAFF_X1} y2={B_LINE_Y[0]}
          stroke={LINE_COLOR} strokeWidth={2.5}
        />

        {/* ── TREBLE STAFF (5 lines) ── */}
        {T_LINE_Y.map((y, i) => (
          <line key={`t${i}`}
            x1={STAFF_X1} y1={y} x2={STAFF_X2} y2={y}
            stroke={LINE_COLOR} strokeWidth={1.6}
          />
        ))}

        {/* ── BASS STAFF (5 lines) ── */}
        {B_LINE_Y.map((y, i) => (
          <line key={`b${i}`}
            x1={STAFF_X1} y1={y} x2={STAFF_X2} y2={y}
            stroke={LINE_COLOR} strokeWidth={1.6}
          />
        ))}

        {/* ── TREBLE CLEF 𝄞 ── */}
        <text
          x={8} y={T_LINE_Y[0] + 12}
          fill={CLEF_COLOR}
          fontSize={108}
          fontFamily="'Times New Roman', 'Apple Symbols', serif"
        >
          {'𝄞'}
        </text>

        {/* ── BASS CLEF 𝄢 ── */}
        <text
          x={9} y={B_LINE_Y[2] + 6}
          fill={CLEF_COLOR}
          fontSize={68}
          fontFamily="'Times New Roman', 'Apple Symbols', serif"
        >
          {'𝄢'}
        </text>

        {/* ── Middle-C ledger line ── */}
        {trebleLedgerY !== null && (
          <line
            x1={NOTE_X - 22} y1={trebleLedgerY}
            x2={NOTE_X + 22} y2={trebleLedgerY}
            stroke={LINE_COLOR} strokeWidth={1.6}
          />
        )}

        {/* ── Accidental (♯) ── */}
        {isAccidental && (
          <text
            x={NOTE_X - 25} y={noteY + 7}
            fill={headColor} fontSize={22}
            fontFamily="'Times New Roman', serif"
            textAnchor="middle"
          >
            ♯
          </text>
        )}

        {/* ── Note head ── */}
        <ellipse
          cx={NOTE_X} cy={noteY}
          rx={NOTE_RX} ry={NOTE_RY}
          fill={headColor}
          transform={`rotate(-18, ${NOTE_X}, ${noteY})`}
        />

        {/* ── Note stem ── */}
        {stemUp ? (
          <line
            x1={NOTE_X + NOTE_RX} y1={noteY}
            x2={NOTE_X + NOTE_RX} y2={noteY - LS * 3.5}
            stroke={headColor} strokeWidth={2}
          />
        ) : (
          <line
            x1={NOTE_X - NOTE_RX} y1={noteY}
            x2={NOTE_X - NOTE_RX} y2={noteY + LS * 3.5}
            stroke={headColor} strokeWidth={2}
          />
        )}

      </svg>

      {/* Note label hint below staff */}
      <div className="mt-1 text-center">
        <span
          className="inline-block px-3 py-1 rounded-full text-white text-sm font-bold"
          style={{ backgroundColor: noteColor + 'cc' }}
        >
          {displayNote(note)}
          {isAccidental && FLAT_NAME[note.slice(0, -1)] && (
            <span className="ml-1 opacity-70 font-normal text-xs">
              / {FLAT_NAME[note.slice(0, -1)]}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

export default StaffDisplay;
