import useStore, { DIFFICULTY_CONFIG } from '../store';

const LEVEL_COLORS = { easy: '#34d399', medium: '#60a5fa', hard: '#f472b6' };
const LEVEL_EMOJI = { easy: '⭐', medium: '🌟', hard: '💫' };

function Stars({ count }) {
  return (
    <span>
      {[1,2,3].map(i => (
        <span key={i} style={{ fontSize: 20, opacity: i <= count ? 1 : 0.2 }}>⭐</span>
      ))}
    </span>
  );
}

export default function HomeScreen() {
  const { currentUser, getProgress, startSession, setScreen, logout } = useStore();
  const prog = getProgress(currentUser?.id);
  const sessions = prog.sessions;
  const lastSessions = sessions.slice(-5).reverse();
  const totalCorrect = sessions.reduce((a, s) => a + s.correct, 0);
  const totalAnswered = sessions.reduce((a, s) => a + s.total, 0);
  const overallAcc = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const streak = calculateStreak(sessions);

  function getStars(accuracy) {
    if (accuracy >= 0.9) return 3;
    if (accuracy >= 0.75) return 2;
    if (accuracy >= 0.6) return 1;
    return 0;
  }

  function calculateStreak(sessions) {
    if (!sessions.length) return 0;
    const dates = [...new Set(sessions.map(s => s.date.slice(0, 10)))].sort().reverse();
    let streak = 0;
    let today = new Date().toISOString().slice(0, 10);
    for (const d of dates) {
      const expected = new Date(today);
      expected.setDate(expected.getDate() - streak);
      if (d === expected.toISOString().slice(0, 10)) streak++;
      else break;
    }
    return streak;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '24px 24px 40px', color: 'white' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 32 }}>{currentUser?.avatar}</div>
            <h1 style={{ fontSize: 26, fontWeight: 900, margin: '4px 0 2px' }}>Hi, {currentUser?.name}! 👋</h1>
            <p style={{ opacity: 0.85, fontSize: 15 }}>Ready to practice?</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 28, fontWeight: 900 }}>{streak} 🔥</div>
            <div style={{ fontSize: 13, opacity: 0.85 }}>day streak</div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: '-20px auto 0', padding: '0 20px' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Sessions', value: sessions.length, icon: '📚' },
            { label: 'Accuracy', value: `${overallAcc}%`, icon: '🎯' },
            { label: 'Streak', value: `${streak}d`, icon: '🔥' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', borderRadius: 16, padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#1f2937' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Difficulty selector */}
        <div style={{ background: 'white', borderRadius: 20, padding: 20, marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: '#1f2937' }}>🎹 Start Practice</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Object.entries(DIFFICULTY_CONFIG).map(([level, config]) => {
              const unlocked = prog.unlockedLevels.includes(level);
              return (
                <button key={level} disabled={!unlocked}
                  onClick={() => startSession(level)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px',
                    background: unlocked ? `${LEVEL_COLORS[level]}18` : '#f3f4f6',
                    border: `2px solid ${unlocked ? LEVEL_COLORS[level] : '#e5e7eb'}`,
                    borderRadius: 14, cursor: unlocked ? 'pointer' : 'not-allowed',
                    opacity: unlocked ? 1 : 0.6, transition: 'all 0.15s', textAlign: 'left',
                  }}
                  onMouseEnter={e => { if (unlocked) e.currentTarget.style.transform = 'scale(1.01)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <div style={{ fontSize: 32 }}>{LEVEL_EMOJI[level]}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 17, color: '#1f2937' }}>{config.label}</div>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>
                      {level === 'easy' && 'Treble clef · 10 questions · No time limit'}
                      {level === 'medium' && 'Both clefs · 15 questions · With ledger lines'}
                      {level === 'hard' && 'Both clefs · 20 questions · Sharps & flats'}
                    </div>
                  </div>
                  {!unlocked && <div style={{ fontSize: 20 }}>🔒</div>}
                  {unlocked && <div style={{ background: LEVEL_COLORS[level], color: 'white', borderRadius: 8, padding: '4px 12px', fontWeight: 700, fontSize: 14 }}>Play</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent sessions */}
        {lastSessions.length > 0 && (
          <div style={{ background: 'white', borderRadius: 20, padding: 20, marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#1f2937', margin: 0 }}>📊 Recent Sessions</h2>
              <button onClick={() => setScreen('progress')} style={{ color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>See all →</button>
            </div>
            {lastSessions.map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: LEVEL_COLORS[s.level], flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 600, color: '#374151' }}>{DIFFICULTY_CONFIG[s.level]?.label}</span>
                  <span style={{ color: '#9ca3af', fontSize: 13, marginLeft: 8 }}>{new Date(s.date).toLocaleDateString()}</span>
                </div>
                <Stars count={getStars(s.accuracy)} />
                <div style={{ fontWeight: 700, color: '#374151', minWidth: 42, textAlign: 'right' }}>{Math.round(s.accuracy * 100)}%</div>
              </div>
            ))}
          </div>
        )}

        {/* Nav buttons */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button onClick={() => setScreen('progress')} style={{ flex: 1, minWidth: 140, padding: '14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: 'pointer' }}>📊 Progress</button>
          <button onClick={() => setScreen('settings')} style={{ flex: 1, minWidth: 140, padding: '14px', background: '#e5e7eb', color: '#374151', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: 'pointer' }}>⚙️ Settings</button>
          <button onClick={logout} style={{ padding: '14px 20px', background: 'none', color: '#9ca3af', border: '2px solid #e5e7eb', borderRadius: 14, fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Sign out</button>
        </div>
      </div>
    </div>
  );
}
