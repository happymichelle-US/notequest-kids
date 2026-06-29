import useStore, { DIFFICULTY_CONFIG } from '../store';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const LEVEL_COLORS = { easy: '#34d399', medium: '#60a5fa', hard: '#f472b6' };

export default function ProgressScreen() {
  const { currentUser, getProgress, setScreen } = useStore();
  const prog = getProgress(currentUser?.id);
  const sessions = prog.sessions;

  const chartData = sessions.slice(-10).map((s, i) => ({
    name: `#${sessions.length - (sessions.slice(-10).length - 1 - i)}`,
    accuracy: Math.round(s.accuracy * 100),
    level: s.level,
  }));

  // Per-note accuracy
  const noteStats = {};
  for (const s of sessions) {
    for (const q of s.questions) {
      if (!q.answered) continue;
      if (!noteStats[q.note]) noteStats[q.note] = { correct: 0, total: 0, clef: q.clef };
      noteStats[q.note].total++;
      if (q.correct) noteStats[q.note].correct++;
    }
  }

  const focusNotes = Object.entries(noteStats)
    .map(([note, s]) => ({ note, ...s, accuracy: s.correct / s.total }))
    .filter(n => n.total >= 2)
    .sort((a, b) => a.accuracy - b.accuracy);

  const totalSessions = sessions.length;
  const overallAcc = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + s.accuracy, 0) / sessions.length * 100)
    : 0;

  // Streak
  let streak = 0;
  const dates = [...new Set(sessions.map(s => s.date.slice(0,10)))].sort().reverse();
  for (let i = 0; i < dates.length; i++) {
    const expected = new Date();
    expected.setDate(expected.getDate() - i);
    if (dates[i] === expected.toISOString().slice(0,10)) streak++;
    else break;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', paddingBottom: 40 }}>
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '24px 24px 32px', color: 'white' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setScreen('home')} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10, padding: '8px 14px', color: 'white', cursor: 'pointer', fontSize: 16, fontWeight: 700 }}>←</button>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>📊 Your Progress</h1>
            <p style={{ opacity: 0.8, margin: '4px 0 0', fontSize: 14 }}>{currentUser?.name}'s stats</p>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: '0 auto', padding: '24px 20px' }}>
        {/* Summary stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Sessions', value: totalSessions, icon: '📚' },
            { label: 'Avg Accuracy', value: `${overallAcc}%`, icon: '🎯' },
            { label: 'Day Streak', value: `${streak} 🔥`, icon: '' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', borderRadius: 16, padding: 16, textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: 26 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#1f2937' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Accuracy chart */}
        {chartData.length > 1 && (
          <div style={{ background: 'white', borderRadius: 20, padding: 20, marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: '#1f2937' }}>📈 Last 10 Sessions</h2>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0,100]} tick={{ fontSize: 12 }} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Line type="monotone" dataKey="accuracy" stroke="#6366f1" strokeWidth={3} dot={{ r: 5, fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Focus notes */}
        {focusNotes.length > 0 && (
          <div style={{ background: 'white', borderRadius: 20, padding: 20, marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4, color: '#1f2937' }}>🎯 Focus Notes</h2>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 16 }}>Notes that need more practice</p>
            {focusNotes.map(n => (
              <div key={n.note} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, background: n.accuracy < 0.6 ? '#ef4444' : n.accuracy < 0.8 ? '#f97316' : '#34d399' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: '#374151', fontSize: 15 }}>{n.clef} clef note</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>{n.total} attempt{n.total > 1 ? 's' : ''}</div>
                </div>
                <div style={{
                  background: n.accuracy < 0.6 ? '#fecaca' : n.accuracy < 0.8 ? '#fed7aa' : '#d1fae5',
                  color: n.accuracy < 0.6 ? '#991b1b' : n.accuracy < 0.8 ? '#9a3412' : '#065f46',
                  borderRadius: 8, padding: '4px 12px', fontWeight: 700, fontSize: 14,
                }}>
                  {Math.round(n.accuracy * 100)}%
                </div>
                {n.accuracy < 0.6 && <span title="Focus note">🎯</span>}
              </div>
            ))}
          </div>
        )}

        {/* Session history */}
        {sessions.length > 0 && (
          <div style={{ background: 'white', borderRadius: 20, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: '#1f2937' }}>📋 Session History</h2>
            {[...sessions].reverse().map(s => {
              const stars = s.accuracy >= 0.9 ? 3 : s.accuracy >= 0.75 ? 2 : s.accuracy >= 0.6 ? 1 : 0;
              return (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, background: LEVEL_COLORS[s.level] }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600, color: '#374151' }}>{DIFFICULTY_CONFIG[s.level]?.label}</span>
                    <span style={{ color: '#9ca3af', fontSize: 13, marginLeft: 8 }}>{new Date(s.date).toLocaleDateString()}</span>
                  </div>
                  <span style={{ fontSize: 16 }}>{[1,2,3].map(i => <span key={i} style={{ opacity: i <= stars ? 1 : 0.2 }}>⭐</span>)}</span>
                  <div style={{ fontWeight: 700, color: '#374151', minWidth: 42, textAlign: 'right' }}>{Math.round(s.accuracy * 100)}%</div>
                </div>
              );
            })}
          </div>
        )}

        {sessions.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#9ca3af' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🎵</div>
            <p style={{ fontSize: 18 }}>Complete your first session to see progress!</p>
          </div>
        )}
      </div>
    </div>
  );
}
