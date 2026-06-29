import React, { useState, useMemo, useRef, useEffect } from 'react';
import Piano from './Piano';
import StaffDisplay from './StaffDisplay';
import { getWeightedNote, getFrequency, displayNote } from '../utils/notes';
import { playTone, playCorrect, playWrong } from '../utils/audio';

const CORRECT_MSGS = (note) => [
  `🎉 Yes! That's ${displayNote(note)}!`,
  `⭐ ${displayNote(note)}! Perfect!`,
  `🌟 Brilliant! It's ${displayNote(note)}!`,
  `🎊 Well done! ${displayNote(note)}!`,
];
const WRONG_MSGS = ['💪 Try again!', '🤗 Keep going!', '😊 You\'ve got this!', '🎯 Try once more!'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const streakLabel = (n) => {
  if (n >= 20) return `🏆 ${n}`;
  if (n >= 10) return `🚀 ${n}`;
  if (n >= 5)  return `🔥🔥 ${n}`;
  if (n >= 2)  return `🔥 ${n}`;
  return null;
};

function PracticePage({ settings, noteStats, onAttempt }) {
  const { includeAccidentals, soundEnabled, hintAfterWrong } = settings;

  const [currentNote, setCurrentNote] = useState(() =>
    getWeightedNote(noteStats, includeAccidentals)
  );
  const [phase, setPhase]           = useState('waiting');
  const [pressedKey, setPressedKey] = useState(null); // { note, octave }
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak]         = useState(0);
  const [sessionStats, setSession]  = useState({ attempts: 0, correct: 0 });
  const [feedbackMsg, setMsg]       = useState('');
  const [msgKey, setMsgKey]         = useState(0);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Build piano key highlight map
  const keyStates = useMemo(() => {
    const s = {};
    if (phase === 'correct' && pressedKey)
      s[`${pressedKey.note}${pressedKey.octave}`] = 'correct';
    if (phase === 'wrong' && pressedKey)
      s[`${pressedKey.note}${pressedKey.octave}`] = 'wrong';
    if (wrongCount >= hintAfterWrong && phase !== 'correct') {
      if (!s[currentNote]) s[currentNote] = 'hint';
    }
    return s;
  }, [phase, pressedKey, currentNote, wrongCount, hintAfterWrong]);

  const handleKeyPress = (note, octave) => {
    if (phase !== 'waiting') return;

    // currentNote is like 'C4' or 'G#3'
    const correct = `${note}${octave}` === currentNote;
    setPressedKey({ note, octave });

    const updatedStats = onAttempt(currentNote, correct);

    if (correct) {
      setPhase('correct');
      setStreak(s => s + 1);
      setWrongCount(0);
      setSession(s => ({ attempts: s.attempts + 1, correct: s.correct + 1 }));
      setMsg(pick(CORRECT_MSGS(currentNote)));
      setMsgKey(k => k + 1);
      if (soundEnabled) { playTone(getFrequency(note, octave)); playCorrect(); }

      timerRef.current = setTimeout(() => {
        const next = getWeightedNote(updatedStats, includeAccidentals, currentNote);
        setCurrentNote(next);
        setPhase('waiting');
        setPressedKey(null);
        setMsg('');
      }, 1400);
    } else {
      const nw = wrongCount + 1;
      setPhase('wrong');
      setStreak(0);
      setWrongCount(nw);
      setSession(s => ({ ...s, attempts: s.attempts + 1 }));
      setMsg(nw >= hintAfterWrong ? '💡 Check the highlighted key!' : pick(WRONG_MSGS));
      setMsgKey(k => k + 1);
      if (soundEnabled) { playTone(getFrequency(note, octave), 0.4); playWrong(); }

      timerRef.current = setTimeout(() => {
        setPhase('waiting');
        setPressedKey(null);
      }, 750);
    }
  };

  const handleSkip = () => {
    clearTimeout(timerRef.current);
    onAttempt(currentNote, false);
    const next = getWeightedNote(noteStats, includeAccidentals, currentNote);
    setCurrentNote(next);
    setPhase('waiting');
    setPressedKey(null);
    setWrongCount(0);
    setStreak(0);
    setMsg('');
  };

  const acc = sessionStats.attempts > 0
    ? Math.round((sessionStats.correct / sessionStats.attempts) * 100) : null;
  const sd = streakLabel(streak);

  return (
    <div className="flex flex-col h-full gap-2 py-1">

      {/* ── Session stats bar ── */}
      <div className="flex-shrink-0 flex items-center justify-between bg-white/70 rounded-xl px-4 py-1.5 text-sm">
        <span className="font-semibold text-gray-600">
          {sessionStats.attempts > 0 ? (
            <>Session: <span className="text-indigo-600 font-bold">{sessionStats.correct}/{sessionStats.attempts}</span>
              {acc !== null && <span className="text-gray-400 ml-1">({acc}%)</span>}
            </>
          ) : <span className="text-gray-400">Let's practice! 🎹</span>}
        </span>
        {sd && <span className="font-bold text-orange-500 animate-float">Streak {sd}</span>}
      </div>

      {/* ── Grand staff display ── */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-0 gap-2">
        <div className={[
          'bg-white rounded-3xl shadow-xl border-4 px-4 py-3 w-full max-w-lg',
          phase === 'correct' ? 'animate-pop' : phase === 'wrong' ? 'animate-shake' : '',
        ].join(' ')}
          style={{ borderColor: phase === 'correct' ? '#22c55e' : phase === 'wrong' ? '#ef4444' : '#e2e8f0' }}
        >
          <StaffDisplay note={currentNote} phase={phase} />
        </div>

        {/* Feedback message */}
        {feedbackMsg && (
          <p key={msgKey}
            className={`text-base font-bold animate-fadeSlideIn ${
              phase === 'correct' ? 'text-green-600' : 'text-orange-500'
            }`}>
            {feedbackMsg}
          </p>
        )}

        {wrongCount >= hintAfterWrong + 2 && phase === 'waiting' && (
          <button onClick={handleSkip}
            className="text-xs text-gray-400 underline hover:text-gray-600">
            Skip this note →
          </button>
        )}
      </div>

      {/* ── Piano keyboard ── */}
      <div className="flex-shrink-0 bg-white rounded-2xl shadow-md px-3 py-2">
        <Piano onKeyPress={handleKeyPress} keyStates={keyStates} />
      </div>
      <p className="flex-shrink-0 text-center text-xs text-gray-400 pb-1">
        Press the matching key on the piano!
      </p>
    </div>
  );
}

export default PracticePage;
