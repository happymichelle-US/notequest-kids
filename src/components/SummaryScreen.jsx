import { useEffect, useState } from 'react';
import useStore, { DIFFICULTY_CONFIG } from '../store';

function Confetti() {
  const [particles] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 1,
      color: ['#fbbf24','#34d399','#60a5fa','#f472b6','#a78bfa'][i % 5],
      size: 8 + Math.random() * 8,
    }))
  );

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 50, overflow: 'hidden' }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.x}%`, top: -20,
          width: p.size, height: p.size, background: p.color, borderRadius: 2,
          animation: `fall 2s ${p.delay}s ease-in forwards`,
        }} />
      ))}
    </div>
  );
}

export default function SummaryScreen() {
  const { activeSession, currentUser, getProgress, startSession, setScreen } = useStore();
  const [showConfetti, setShowConfetti] = useState(false);

  const prog = getProgress(currentUser?.id);
  const sessions = prog.sessions;
  const lastSession = sessions[sessions.length - 1];

  useEffect(() => {
    if (lastSession?.accuracy >= 0.75) setShowConfetti(true);
    const t = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(t);
  }, []);

  if (!lastSession) return null;

  const accuracy = lastSession.accuracy;
  const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.75 ? 2 : accuracy >= 0.6 ? 1 : 0;
  const level = lastSession.level || activeSession?.level;
  const config = DIFFICULTY_CONFIG[level];

  const focusNotes = Object.entries(prog.errorWeights)
    .filter(([, w]) => w > 0)
    .sort(([,a],[,b]) => b - a)
    .slice(0, 5);

  const newlyUnlocked = ['medium','hard'].find(l =>
    prog.unlockedLevels.includes(l) &&
    !getUnlockedBefore(sessions.slice(0,-1), l)
  );

  function getUnlockedBefore(sessions, level) {
    // simplified - just check if there were enough sessions before
    return false;
  }

  const messages = [
    stars === 3 ? "Perfect! You're a music star! 🌟" : '',
    stars === 2 ? "Awesome work! Keep it up! 🎵" : '',
    stars === 1 ? "Good effort! Practice makes perfect! 🎹" : '',
    stars === 0 ? "Keep going — you're getting better! 💪" : '',
  ].find(Boolean);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      {showConfetti && <Confetti />}

      <div style={{ background: 'white', borderRadius: 28, padding: '40px 32px', maxWidth: 420, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ fontSize: 70, marginBottom: 8 }}>
          {stars === 3 ? '🏆' : stars === 2 ? '🎖️' : stars === 1 ? '🎵' : '🎹'}
        </div>

        <h2 style={{ fontSize: 26, fontWeight: 900, color: '#1f2937', marginBottom: 4 }}>Session Complete!</h2>
        <p style={{ color: '#6b7280', marginBottom: 24, fontSize: 16 }}>{messages}</p>

        {/* Stars */}
        <div style={{ fontSize: 44, marginBottom: 20, letterSpacing: 8 }}>
          {[1,2,3].map(i => (
            <span key={i} style={{ opacity: i <= stars ? 1 : 0.2, transition: `opacity 0.3s ${i * 0.15}s` }}>⭐</span>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          <div style={{ background: '#f0fdf4', borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: '#16a34a' }}>{lastSession.correct}</div>
            <div style={{ fontSize: 13, color: '#15803d' }}>Correct</div>
          </div>
          <div style={{ background: '#fff7ed', borderRadius: 16, padding: 16 }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: '#ea580c' }}>{lastSession.total - lastSession.correct}</div>
            <div style={{ fontSize: 13, color: '#c2410c' }}>Missed</div>
          </div>
          <div style={{ background: '#eff6ff', borderRadius: 16, padding: 16, gridColumn: '1/-1' }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: '#2563eb' }}>{Math.round(accuracy * 100)}%</div>
            <div style={{ fontSize: 13, color: '#1d4ed8' }}>Accuracy</div>
          </div>
        </div>

        {/* Focus notes */}
        {focusNotes.length > 0 && (
          <div style={{ background: '#fef9c3', border: '2px solid #fde047', borderRadius: 16, padding: '14px 20px', marginBottom: 20, textAlign: 'left' }}>
            <div style={{ fontWeight: 800, color: '#713f12', marginBottom: 8 }}>🎯 Keep practicing:</div>
            {focusNotes.map(([note, count]) => (
              <div key={note} style={{ display: 'flex', justifyContent: 'space-between', color: '#92400e', fontSize: 14, padding: '2px 0' }}>
                <span>Note position on staff</span>
                <span style={{ fontWeight: 700 }}>{count} miss{count > 1 ? 'es' : ''}</span>
              </div>
            ))}
          </div>
        )}

        {/* New unlock notification */}
        {prog.unlockedLevels.includes('medium') && sessions.filter(s => s.level === 'easy').length === 3 && (
          <div style={{ background: '#d1fae5', border: '2px solid #34d399', borderRadius: 16, padding: '12px 20px', marginBottom: 20 }}>
            <div style={{ fontWeight: 800, color: '#065f46' }}>🔓 Medium Level Unlocked!</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, flexDirection: 'column' }}>
          <button onClick={() => startSession(level)} style={{ padding: '14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 14, fontSize: 17, fontWeight: 700, cursor: 'pointer' }}>
            🎹 Play Again
          </button>
          <button onClick={() => setScreen('home')} style={{ padding: '14px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>
            🏠 Home
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fall {
          to { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
