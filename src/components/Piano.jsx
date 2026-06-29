import React, { useRef, useState, useEffect } from 'react';

const OCTAVES = [3, 4]; // C3–B4 covers both bass and treble practice range

// wi = white-key index within octave (0–6); bwi = fractional position for centering black key
const OCTAVE_LAYOUT = [
  { note: 'C',  isBlack: false, wi: 0 },
  { note: 'C#', isBlack: true,  bwi: 0.65 },
  { note: 'D',  isBlack: false, wi: 1 },
  { note: 'D#', isBlack: true,  bwi: 1.75 },
  { note: 'E',  isBlack: false, wi: 2 },
  { note: 'F',  isBlack: false, wi: 3 },
  { note: 'F#', isBlack: true,  bwi: 3.65 },
  { note: 'G',  isBlack: false, wi: 4 },
  { note: 'G#', isBlack: true,  bwi: 4.70 },
  { note: 'A',  isBlack: false, wi: 5 },
  { note: 'A#', isBlack: true,  bwi: 5.75 },
  { note: 'B',  isBlack: false, wi: 6 },
];

function Piano({ onKeyPress, keyStates = {} }) {
  const containerRef = useRef(null);
  const [keyWidth, setKeyWidth] = useState(52);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (w > 0) {
        setKeyWidth(Math.max(42, Math.min(72, Math.floor(w / (OCTAVES.length * 7)))));
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const WK_H = Math.min(180, Math.round(keyWidth * 3.3));
  const BK_W = Math.round(keyWidth * 0.60);
  const BK_H = Math.round(WK_H * 0.63);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto pb-1">
      <div
        className="relative mx-auto select-none"
        style={{ width: OCTAVES.length * 7 * keyWidth, height: WK_H + 8 }}
      >
        {/* White keys */}
        {OCTAVES.flatMap((oct, oi) =>
          OCTAVE_LAYOUT.filter(k => !k.isBlack).map(({ note, wi }) => {
            const keyId = `${note}${oct}`;
            const state = keyStates[keyId] || 'idle';
            const isC = note === 'C';
            const left = (oi * 7 + wi) * keyWidth;

            return (
              <button
                key={keyId}
                onPointerDown={(e) => { e.preventDefault(); onKeyPress(note, oct); }}
                className={[
                  'piano-white-key',
                  state === 'correct' ? 'bg-green-300 border-green-500' :
                  state === 'wrong'   ? 'bg-red-300   border-red-500'   :
                  state === 'hint'    ? 'bg-amber-200 border-amber-400 animate-pulse' :
                                       'bg-white hover:bg-indigo-50',
                ].join(' ')}
                style={{ left, width: keyWidth - 1, height: WK_H, zIndex: 1 }}
              >
                <span className={`absolute bottom-2 w-full text-center font-bold
                  ${isC ? 'text-indigo-600' : 'text-gray-400'}
                  ${keyWidth < 50 ? 'text-[9px]' : 'text-xs'}`}>
                  {isC ? `C${oct}` : note}
                </span>
              </button>
            );
          })
        )}

        {/* Black keys */}
        {OCTAVES.flatMap((oct, oi) =>
          OCTAVE_LAYOUT.filter(k => k.isBlack).map(({ note, bwi }) => {
            const keyId = `${note}${oct}`;
            const state = keyStates[keyId] || 'idle';
            const left = (oi * 7 + bwi) * keyWidth - BK_W / 2;

            return (
              <button
                key={keyId}
                onPointerDown={(e) => { e.preventDefault(); onKeyPress(note, oct); }}
                className={[
                  'piano-black-key',
                  state === 'correct' ? 'bg-green-500' :
                  state === 'wrong'   ? 'bg-red-500'   :
                  state === 'hint'    ? 'bg-amber-400 animate-pulse' :
                                       'bg-gray-900 hover:bg-gray-700',
                ].join(' ')}
                style={{ left, width: BK_W, height: BK_H }}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

export default Piano;
