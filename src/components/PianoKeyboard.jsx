import { useState, useEffect, useCallback } from 'react';

// Generate keys from C3 to B6
function generateKeys(startOctave = 3, endOctave = 6) {
  const notes = ['C','D','E','F','G','A','B'];
  const blackPattern = [false, true, true, false, true, true, true]; // after which whites have blacks
  const keys = [];
  let whiteIndex = 0;

  for (let oct = startOctave; oct <= endOctave; oct++) {
    for (let i = 0; i < 7; i++) {
      const note = `${notes[i]}${oct}`;
      keys.push({ note, type: 'white', whiteIndex: whiteIndex++ });
      if (blackPattern[i] && !(oct === endOctave && i >= 5)) {
        const sharpNote = `${notes[i]}#${oct}`;
        const flatNote = `${notes[i+1]}b${oct}`;
        keys.push({ note: sharpNote, flatNote, type: 'black', afterWhite: whiteIndex - 1 });
      }
    }
  }
  return keys;
}

const KEYS = generateKeys(3, 6);
const WHITE_KEYS = KEYS.filter(k => k.type === 'white');
const BLACK_KEYS = KEYS.filter(k => k.type === 'black');

const WHITE_KEY_WIDTH = 36;
const WHITE_KEY_HEIGHT = 130;
const BLACK_KEY_WIDTH = 22;
const BLACK_KEY_HEIGHT = 80;

export default function PianoKeyboard({ onKeyPress, highlightNote = null, showCorrectNote = null, disabled = false }) {
  const [pressedKey, setPressedKey] = useState(null);

  const handlePress = useCallback((note) => {
    if (disabled) return;
    setPressedKey(note);
    onKeyPress?.(note);
    setTimeout(() => setPressedKey(null), 500);
  }, [disabled, onKeyPress]);

  const totalWidth = WHITE_KEYS.length * WHITE_KEY_WIDTH;

  function getBlackKeyLeft(afterWhite) {
    return afterWhite * WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2;
  }

  function isHighlighted(key) {
    if (pressedKey && (pressedKey === key.note || pressedKey === key.flatNote)) return 'pressed';
    if (showCorrectNote && (showCorrectNote === key.note || showCorrectNote === key.flatNote)) return 'correct';
    if (highlightNote && (highlightNote === key.note || highlightNote === key.flatNote)) return 'highlight';
    return null;
  }

  return (
    <div style={{ overflowX: 'auto', padding: '0 8px' }}>
      <div style={{ position: 'relative', width: totalWidth, height: WHITE_KEY_HEIGHT + 10, margin: '0 auto', maxWidth: '100%' }}>
        {/* White keys */}
        {WHITE_KEYS.map((key, i) => {
          const state = isHighlighted(key);
          return (
            <div
              key={key.note}
              onClick={() => handlePress(key.note)}
              style={{
                position: 'absolute',
                left: i * WHITE_KEY_WIDTH,
                top: 0,
                width: WHITE_KEY_WIDTH - 2,
                height: WHITE_KEY_HEIGHT,
                background: state === 'pressed' ? '#93c5fd'
                  : state === 'correct' ? '#86efac'
                  : state === 'highlight' ? '#fde68a'
                  : 'white',
                border: '1px solid #d1d5db',
                borderRadius: '0 0 6px 6px',
                cursor: disabled ? 'default' : 'pointer',
                transition: 'background 0.15s',
                zIndex: 1,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 4,
                userSelect: 'none',
                boxShadow: state ? '0 0 0 2px rgba(59,130,246,0.3)' : '1px 2px 3px rgba(0,0,0,0.1)',
              }}
            />
          );
        })}
        {/* Black keys */}
        {BLACK_KEYS.map((key) => {
          const state = isHighlighted(key);
          return (
            <div
              key={key.note}
              onClick={() => handlePress(key.note)}
              style={{
                position: 'absolute',
                left: getBlackKeyLeft(key.afterWhite),
                top: 0,
                width: BLACK_KEY_WIDTH,
                height: BLACK_KEY_HEIGHT,
                background: state === 'pressed' ? '#60a5fa'
                  : state === 'correct' ? '#4ade80'
                  : state === 'highlight' ? '#fbbf24'
                  : '#1f2937',
                borderRadius: '0 0 4px 4px',
                cursor: disabled ? 'default' : 'pointer',
                zIndex: 2,
                transition: 'background 0.15s',
                userSelect: 'none',
                boxShadow: '1px 3px 5px rgba(0,0,0,0.4)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
