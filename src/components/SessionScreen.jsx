import { useEffect, useState, useRef, useCallback } from 'react';
import useStore, { DIFFICULTY_CONFIG } from '../store';
import MusicStaff from './MusicStaff';
import PianoKeyboard from './PianoKeyboard';
import { playNote, playSuccess, playTryAgain } from '../audio';

const MASCOT_STATES = {
  idle: '🦉',
  correct: '🎉',
  wrong: '😅',
  hint: '💡',
};

function FeedbackOverlay({ feedbackState, correctNote, onNext }) {
  useEffect(() => {
    if (feedbackState?.correct) {
      playSuccess();
      const t = setTimeout(onNext, 1000);
      return () => clearTimeout(t);
    }
    if (feedbackState?.showCorrectKey) {
      const t = setTimeout(onNext, 2200);
      return () => clearTimeout(t);
    }
  }, [feedbackState]);

  if (!feedbackState) return null;

  if (feedbackState.correct) return (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(52,211,153,0.15)', borderRadius: 20, zIndex: 10,
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 80, animation: 'bounce 0.5s ease' }}>⭐</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: '#065f46', marginTop: 8 }}>Great job!</div>
      </div>
    </div>
  );

  if (feedbackState.retry) return (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(251,191,36,0.12)', borderRadius: 20, zIndex: 10,
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 60 }}>😅</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#92400e', marginTop: 8 }}>Almost — look again!</div>
        <div style={{ fontSize: 15, color: '#b45309', marginTop: 4 }}>Try once more!</div>
      </div>
    </div>
  );

  return null;
}

export default function SessionScreen() {
  const { activeSession, answerQuestion, nextQuestion, feedbackState, pauseSession, resumeSession, setScreen, getProgress, currentUser } = useStore();
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);

  if (!activeSession) return null;

  const { level, questions, currentIndex, paused } = activeSession;
  const config = DIFFICULTY_CONFIG[level];
  const q = questions[currentIndex];
  const progress = currentIndex + 1;
  const total = questions.length;

  // Timer
  useEffect(() => {
    if (config.timeLimitEnabled && config.timeLimit && !feedbackState && !paused) {
      setTimeLeft(config.timeLimit);
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            // Time's up - count as wrong
            answerQuestion('__timeout__');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [currentIndex, paused, feedbackState]);

  useEffect(() => {
    if (feedbackState?.retry) {
      clearInterval(timerRef.current);
      playTryAgain();
    }
  }, [feedbackState]);

  const handleKeyPress = useCallback(async (note) => {
    if (feedbackState && !feedbackState.retry) return;
    await playNote(note);
    answerQuestion(note);
    setShowHint(false);
  }, [feedbackState, answerQuestion]);

  const prog = getProgress(currentUser?.id);
  const errorWeight = prog.errorWeights[q?.note] || 0;
  const isFocusNote = errorWeight > 2;

  const answeredCount = questions.filter(q => q.answered).length;
  const correctCount = questions.filter(q => q.correct).length;

  if (paused) return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', borderRadius: 24, padding: 40, textAlign: 'center', maxWidth: 360, width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
        <div style={{ fontSize: 60, marginBottom: 16 }}>⏸️</div>
        <h2 style={{ fontSize: 26, fontWeight: 900, marginBottom: 8 }}>Paused</h2>
        <p style={{ color: '#6b7280', marginBottom: 24 }}>Question {progress} of {total}</p>
        <button onClick={resumeSession} style={{ width: '100%', padding: '14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 14, fontSize: 18, fontWeight: 700, cursor: 'pointer', marginBottom: 12 }}>▶ Resume</button>
        <button onClick={() => setScreen('home')} style={{ width: '100%', padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>🏠 Home</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f0f4ff 0%, #e0e7ff 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 16px' }}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: 680, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <button onClick={pauseSession} style={{ background: 'white', border: 'none', borderRadius: 12, padding: '8px 16px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', fontSize: 16 }}>⏸ Pause</button>
        <div style={{ fontWeight: 800, fontSize: 18, color: '#4338ca' }}>Question {progress} / {total}</div>
        <div style={{ background: 'white', borderRadius: 12, padding: '8px 16px', fontWeight: 700, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', color: '#374151' }}>
          {correctCount}/{answeredCount} ✓
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 680, height: 8, background: '#e5e7eb', borderRadius: 4, marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${(progress / total) * 100}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 4, transition: 'width 0.3s' }} />
      </div>

      {/* Mascot + Timer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, width: '100%', maxWidth: 680, justifyContent: 'space-between' }}>
        <div style={{ fontSize: 48 }}>
          {feedbackState?.correct ? '🎉' : feedbackState?.retry ? '😅' : feedbackState?.showCorrectKey ? '💡' : '🦉'}
        </div>
        {timeLeft !== null && (
          <div style={{ background: timeLeft <= 3 ? '#fecaca' : 'white', borderRadius: 50, width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', color: timeLeft <= 3 ? '#ef4444' : '#374151', transition: 'background 0.3s' }}>
            {timeLeft}
          </div>
        )}
        {isFocusNote && <div style={{ background: '#fef3c7', borderRadius: 12, padding: '6px 14px', fontWeight: 700, color: '#92400e', fontSize: 14 }}>🎯 Focus Note</div>}
      </div>

      {/* Staff */}
      <div style={{ position: 'relative', marginBottom: 28, width: '100%', maxWidth: 480, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative' }}>
          <MusicStaff
            note={q?.note}
            clef={q?.clef}
            width={Math.max(280, Math.min(480, (window.innerWidth || 600) - 48))}
            height={220}
          />
          <FeedbackOverlay
            feedbackState={feedbackState}
            correctNote={q?.note}
            onNext={nextQuestion}
          />
        </div>
      </div>

      {/* Clef label */}
      <div style={{ marginBottom: 16, background: 'white', borderRadius: 10, padding: '6px 16px', fontWeight: 700, color: '#6b7280', fontSize: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        {q?.clef === 'treble' ? '𝄞 Treble Clef' : '𝄢 Bass Clef'}
      </div>

      {/* Hint button */}
      {config.hintsAllowed && !feedbackState?.correct && (
        <button onClick={() => setShowHint(h => !h)}
          style={{ marginBottom: 16, background: showHint ? '#fef3c7' : 'white', border: '2px solid #fbbf24', borderRadius: 12, padding: '8px 18px', fontWeight: 700, color: '#92400e', cursor: 'pointer', fontSize: 15 }}>
          💡 {showHint ? 'Hide Hint' : 'Show Hint'}
        </button>
      )}

      {showHint && (
        <div style={{ background: '#fef9c3', border: '2px solid #fde047', borderRadius: 16, padding: '16px 24px', marginBottom: 16, maxWidth: 400, width: '100%', textAlign: 'center' }}>
          <p style={{ margin: 0, fontWeight: 600, color: '#713f12' }}>
            Find the key on the keyboard that matches the note's position on the staff!
          </p>
        </div>
      )}

      {/* Correct note reveal after 2 wrong */}
      {feedbackState?.showCorrectKey && (
        <div style={{ background: '#d1fae5', border: '2px solid #34d399', borderRadius: 16, padding: '12px 24px', marginBottom: 16, textAlign: 'center' }}>
          <p style={{ margin: 0, fontWeight: 700, color: '#065f46' }}>The correct key is highlighted in green 👇</p>
        </div>
      )}

      {/* Piano */}
      <div style={{ width: '100%', maxWidth: 720 }}>
        <PianoKeyboard
          onKeyPress={handleKeyPress}
          showCorrectNote={feedbackState?.showCorrectKey ? q?.note : null}
          disabled={feedbackState?.correct || feedbackState?.showCorrectKey}
        />
      </div>
    </div>
  );
}
