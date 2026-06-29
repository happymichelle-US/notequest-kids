import { useState } from 'react';
import useStore from '../store';

const AVATARS = ['🦉','🐸','🦊','🐼','🐨','🦋','🐙','🦄','🐶','🐱','🐻','🐯'];
const COLORS = ['#fde68a','#a7f3d0','#bfdbfe','#fecaca','#e9d5ff','#fed7aa','#d1fae5','#fce7f3'];

function PinPad({ onComplete, pinLength = 4 }) {
  const [pin, setPin] = useState('');
  const digits = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  const handleDigit = (d) => {
    if (d === '⌫') { setPin(p => p.slice(0,-1)); return; }
    if (d === '') return;
    const next = pin + d;
    setPin(next);
    if (next.length === pinLength) {
      onComplete(next);
      setPin('');
    }
  };

  return (
    <div className="text-center">
      <div className="flex justify-center gap-3 mb-6">
        {Array.from({ length: pinLength }).map((_, i) => (
          <div key={i} style={{
            width: 20, height: 20, borderRadius: '50%',
            background: i < pin.length ? '#6366f1' : '#e5e7eb'
          }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, maxWidth: 200, margin: '0 auto' }}>
        {digits.map((d, i) => (
          <button key={i} onClick={() => handleDigit(d)}
            style={{
              padding: '14px 0', fontSize: 22, fontWeight: 700,
              background: d ? '#f3f4f6' : 'transparent',
              border: '2px solid', borderColor: d ? '#e5e7eb' : 'transparent',
              borderRadius: 12, cursor: d ? 'pointer' : 'default',
              transition: 'all 0.1s',
            }}
            onMouseDown={e => { if(d) e.currentTarget.style.background = '#e5e7eb'; }}
            onMouseUp={e => { if(d) e.currentTarget.style.background = '#f3f4f6'; }}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function LoginScreen() {
  const { profiles, login, addProfile, setScreen } = useStore();
  const [mode, setMode] = useState('select'); // select | pin | newProfile | parent
  const [selected, setSelected] = useState(null);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState(AVATARS[0]);
  const [newPin, setNewPin] = useState('');
  const [newPinConfirm, setNewPinConfirm] = useState('');
  const [step, setStep] = useState(1); // 1=name+avatar, 2=pin, 3=confirm
  const [error, setError] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPass, setParentPass] = useState('');

  const handleSelectProfile = (profile) => {
    if (profile.pin) {
      setSelected(profile);
      setMode('pin');
    } else {
      login(profile);
    }
  };

  const handlePin = (pin) => {
    if (pin === selected.pin) {
      login(selected);
    } else {
      setError('Wrong PIN, try again!');
      setTimeout(() => setError(''), 2000);
    }
  };

  const handleCreateProfile = () => {
    if (step === 1) {
      if (!newName.trim()) { setError('Please enter a name!'); return; }
      setError('');
      setStep(2);
    } else if (step === 2) {
      // pin entered via PinPad callback
    } else if (step === 3) {
      // confirm
    }
  };

  const handleNewPin = (pin) => {
    setNewPin(pin);
    setStep(3);
  };

  const handleConfirmPin = (pin) => {
    if (pin !== newPin) { setError('PINs don\'t match! Try again.'); setStep(2); setNewPin(''); return; }
    const profile = addProfile({ name: newName.trim(), avatar: newAvatar, pin });
    login(profile);
  };

  const handleParentLogin = (e) => {
    e.preventDefault();
    // Simple demo: accept any non-empty credentials
    if (parentEmail && parentPass) {
      const parentProfile = { id: 'parent', name: 'Parent', type: 'parent', email: parentEmail };
      login(parentProfile);
    }
  };

  if (mode === 'pin') return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', borderRadius: 24, padding: '40px 32px', maxWidth: 340, width: '90%', textAlign: 'center' }}>
        <div style={{ fontSize: 64 }}>{selected?.avatar}</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: '12px 0 24px', color: '#1f2937' }}>Hi, {selected?.name}!</h2>
        <p style={{ color: '#6b7280', marginBottom: 20 }}>Enter your PIN</p>
        <PinPad onComplete={handlePin} />
        {error && <p style={{ color: '#ef4444', marginTop: 12, fontWeight: 600 }}>{error}</p>}
        <button onClick={() => { setMode('select'); setSelected(null); }} style={{ marginTop: 20, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: 15 }}>← Back</button>
      </div>
    </div>
  );

  if (mode === 'newProfile') return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', borderRadius: 24, padding: '40px 32px', maxWidth: 380, width: '90%' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, textAlign: 'center', marginBottom: 24, color: '#1f2937' }}>🎹 Create Profile</h2>
        {step === 1 && (
          <>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 8, color: '#374151' }}>Your name</label>
            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Emma"
              style={{ width: '100%', padding: '12px 16px', fontSize: 18, border: '2px solid #e5e7eb', borderRadius: 12, marginBottom: 20, boxSizing: 'border-box' }} />
            <label style={{ display: 'block', fontWeight: 700, marginBottom: 12, color: '#374151' }}>Pick an avatar</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 8, marginBottom: 24 }}>
              {AVATARS.map(a => (
                <button key={a} onClick={() => setNewAvatar(a)}
                  style={{ fontSize: 28, padding: 8, borderRadius: 12, border: '3px solid', borderColor: a === newAvatar ? '#6366f1' : 'transparent', background: a === newAvatar ? '#ede9fe' : '#f9fafb', cursor: 'pointer' }}>
                  {a}
                </button>
              ))}
            </div>
            {error && <p style={{ color: '#ef4444', marginBottom: 12 }}>{error}</p>}
            <button onClick={handleCreateProfile} style={{ width: '100%', padding: '14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 14, fontSize: 18, fontWeight: 700, cursor: 'pointer' }}>Next →</button>
          </>
        )}
        {step === 2 && (
          <>
            <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 20 }}>Choose a 4-digit PIN for your profile</p>
            <PinPad onComplete={handleNewPin} />
            {error && <p style={{ color: '#ef4444', textAlign: 'center', marginTop: 12 }}>{error}</p>}
          </>
        )}
        {step === 3 && (
          <>
            <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 20 }}>Confirm your PIN</p>
            <PinPad onComplete={handleConfirmPin} />
            {error && <p style={{ color: '#ef4444', textAlign: 'center', marginTop: 12 }}>{error}</p>}
          </>
        )}
        <button onClick={() => { setMode('select'); setStep(1); setNewName(''); setError(''); }} style={{ marginTop: 16, display: 'block', color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, margin: '16px auto 0' }}>← Back</button>
      </div>
    </div>
  );

  if (mode === 'parent') return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', borderRadius: 24, padding: '40px 32px', maxWidth: 360, width: '90%' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, textAlign: 'center', marginBottom: 24, color: '#1f2937' }}>👨‍👩‍👧 Parent / Teacher</h2>
        <form onSubmit={handleParentLogin}>
          <input type="email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} placeholder="Email address"
            style={{ width: '100%', padding: '12px 16px', fontSize: 16, border: '2px solid #e5e7eb', borderRadius: 12, marginBottom: 14, boxSizing: 'border-box' }} />
          <input type="password" value={parentPass} onChange={e => setParentPass(e.target.value)} placeholder="Password"
            style={{ width: '100%', padding: '12px 16px', fontSize: 16, border: '2px solid #e5e7eb', borderRadius: 12, marginBottom: 20, boxSizing: 'border-box' }} />
          <button type="submit" style={{ width: '100%', padding: '14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 14, fontSize: 18, fontWeight: 700, cursor: 'pointer' }}>Sign In</button>
        </form>
        <button onClick={() => setMode('select')} style={{ marginTop: 16, display: 'block', color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, margin: '16px auto 0' }}>← Back</button>
      </div>
    </div>
  );

  // Profile select screen
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 600, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 60 }}>🎹</div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: 'white', margin: '12px 0 8px' }}>NoteQuest Kids</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18 }}>Who's practicing today?</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 16, marginBottom: 24 }}>
          {profiles.map(profile => (
            <button key={profile.id} onClick={() => handleSelectProfile(profile)}
              style={{
                background: 'white', border: 'none', borderRadius: 20, padding: '24px 16px',
                cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <div style={{ fontSize: 52, marginBottom: 8 }}>{profile.avatar}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#1f2937' }}>{profile.name}</div>
            </button>
          ))}

          <button onClick={() => setMode('newProfile')}
            style={{
              background: 'rgba(255,255,255,0.2)', border: '3px dashed rgba(255,255,255,0.5)', borderRadius: 20,
              padding: '24px 16px', cursor: 'pointer', color: 'white', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
          >
            <div style={{ fontSize: 40, marginBottom: 8 }}>＋</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Add Player</div>
          </button>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button onClick={() => setMode('parent')}
            style={{ color: 'rgba(255,255,255,0.7)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, textDecoration: 'underline' }}>
            Parent / Teacher Login
          </button>
        </div>
      </div>
    </div>
  );
}
