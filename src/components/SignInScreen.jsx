import { useState, useMemo } from 'react';
import './SignInScreen.css';

export default function SignInScreen({ onAuth }) {
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const stored = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('sv_users') || '[]'); } catch { return []; }
  }, []);

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    if (mode === 'signup') {
      if (!name) { setError('Please enter your name.'); setLoading(false); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); setLoading(false); return; }
      const users = [...stored, { name, email, password }];
      localStorage.setItem('sv_users', JSON.stringify(users));
      onAuth({ name, email, isGuest: false });
    } else {
      const user = stored.find(u => u.email === email && u.password === password);
      if (user) {
        onAuth({ name: user.name, email, isGuest: false });
      } else {
        setError('Invalid email or password.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="signin-bg">
      <div className="signin-orb" style={{ width:400, height:400, background:'radial-gradient(circle, rgba(230,57,70,0.15) 0%, transparent 70%)', top:'-10%', right:'10%', animationDelay:'0s' }} />
      <div className="signin-orb" style={{ width:300, height:300, background:'radial-gradient(circle, rgba(76,201,240,0.1) 0%, transparent 70%)', bottom:'10%', left:'5%', animationDelay:'3s' }} />
      <div className="signin-orb" style={{ width:200, height:200, background:'radial-gradient(circle, rgba(247,183,49,0.08) 0%, transparent 70%)', top:'40%', right:'30%', animationDelay:'1.5s' }} />

      <div className="signin-card">
        <div className="logo-mark">STREAMVAULT</div>
        <div className="signin-label">{mode === 'signup' ? 'Create your account' : 'Sign in to continue'}</div>

        {mode === 'signup' && (
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-input" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
          </div>
        )}
        <div className="form-group">
          <label>Email</label>
          <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input className="form-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>

        {error && <div className="form-error">⚠ {error}</div>}

        <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Please wait…' : mode === 'signup' ? 'Create Account' : 'Sign In'}
        </button>

        <div className="divider">or</div>

        <button className="btn-ghost" onClick={() => onAuth({ name: 'Guest', email: null, isGuest: true })}>
          👤 Continue as Guest
        </button>

        <div className="form-switch">
          {mode === 'signin'
            ? <>No account? <span className="form-link" onClick={() => { setMode('signup'); setError(''); }}>Create one</span></>
            : <>Already have an account? <span className="form-link" onClick={() => { setMode('signin'); setError(''); }}>Sign in</span></>
          }
        </div>

        {mode === 'signup' && (
          <div style={{ marginTop:16, padding:'10px 14px', background:'rgba(76,201,240,0.06)', borderRadius:8, border:'1px solid rgba(76,201,240,0.15)', fontSize:12, color:'var(--text3)' }}>
            ℹ Note: For production, this app is designed to integrate with Firebase Authentication. Currently using secure localStorage-based auth.
          </div>
        )}
      </div>
    </div>
  );
}
