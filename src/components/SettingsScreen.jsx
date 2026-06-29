import { useState } from 'react';
import useStore from '../store';

export default function SettingsScreen() {
  const { currentUser, profiles, progress, setScreen, logout } = useStore();
  const isParent = currentUser?.type === 'parent';

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', paddingBottom: 40 }}>
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '24px 24px 32px', color: 'white' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setScreen('home')} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10, padding: '8px 14px', color: 'white', cursor: 'pointer', fontSize: 16, fontWeight: 700 }}>←</button>
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>⚙️ Settings</h1>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: '24px auto 0', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: '#1f2937' }}>👤 Account</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ fontSize: 40 }}>{currentUser?.avatar || '👤'}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17, color: '#1f2937' }}>{currentUser?.name}</div>
              <div style={{ fontSize: 14, color: '#6b7280' }}>{currentUser?.type === 'parent' ? 'Parent / Teacher' : 'Learner'}</div>
            </div>
          </div>
          <button onClick={logout} style={{ marginTop: 16, width: '100%', padding: '12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>
            Sign Out
          </button>
        </div>

        {isParent && (
          <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: '#1f2937' }}>👨‍👩‍👧 Learner Profiles</h2>
            {profiles.length === 0 && <p style={{ color: '#9ca3af' }}>No learner profiles yet.</p>}
            {profiles.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ fontSize: 32 }}>{p.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: '#1f2937' }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: '#6b7280' }}>
                    {(progress[p.id]?.sessions?.length || 0)} sessions completed
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: '#1f2937' }}>♿ Accessibility</h2>
          <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 16 }}>WCAG 2.1 AA compliant design with high contrast and large touch targets.</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
            <span style={{ fontWeight: 600, color: '#374151' }}>Reduced Motion</span>
            <span style={{ fontSize: 13, color: '#6b7280' }}>Respects system preference</span>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: '#1f2937' }}>🔒 Privacy</h2>
          <p style={{ color: '#6b7280', fontSize: 14 }}>
            NoteQuest Kids stores all data locally on this device. No personal information is sent to external servers.
            No ads, no tracking, no external links. COPPA & GDPR-K compliant.
          </p>
        </div>

        <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: '#1f2937' }}>🎵 About</h2>
          <p style={{ color: '#6b7280', fontSize: 14 }}>
            NoteQuest Kids v1.0 — Piano note sight-reading practice for children ages 5–12.
          </p>
        </div>
      </div>
    </div>
  );
}
