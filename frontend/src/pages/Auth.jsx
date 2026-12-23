import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Auth() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login'); // login | register | forgot | reset
  const [f, setF] = useState({ email: '', password: '', displayName: '', token: '' });
  const [err, setErr] = useState(''); const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      if (mode === 'login' || mode === 'register') login(await api.post(`/auth/${mode}`, f));
      else if (mode === 'forgot') {
        const r = await api.post('/auth/forgot', { email: f.email });
        setMsg(r.resetToken ? `Demo reset token: ${r.resetToken}` : r.message);
        if (r.resetToken) setF({ ...f, token: r.resetToken });
        setMode('reset');
      } else { const r = await api.post('/auth/reset', { token: f.token, password: f.password }); setMsg(r.message); setMode('login'); }
    } catch (x) { setErr(x.message); }
  };

  return (
    <div className="card auth">
      <div className="brand">◆ Budgetly</div>
      <p className="muted">{{ login: 'Log in to your account', register: 'Create your account', forgot: 'Reset your password', reset: 'Enter reset token & new password' }[mode]}</p>
      <form onSubmit={submit}>
        {mode === 'register' && <input placeholder="Display name" value={f.displayName} onChange={set('displayName')} />}
        {mode !== 'reset' && <input type="email" placeholder="Email" value={f.email} onChange={set('email')} required />}
        {mode === 'reset' && <input placeholder="Reset token" value={f.token} onChange={set('token')} required />}
        {mode !== 'forgot' && <input type="password" placeholder={mode === 'reset' ? 'New password (min 8)' : 'Password (min 8)'} value={f.password} onChange={set('password')} required minLength={8} />}
        <button className="btn">{{ login: 'Log in', register: 'Register', forgot: 'Get reset token', reset: 'Update password' }[mode]}</button>
      </form>
      {err && <div className="error">{err}</div>}{msg && <div className="ok">{msg}</div>}
      <div className="row" style={{ marginTop: 14, fontSize: 13 }}>
        {mode === 'login' ? <>
          <a href="#" onClick={(e) => { e.preventDefault(); setMode('register'); }}>Create account</a>
          <a href="#" onClick={(e) => { e.preventDefault(); setMode('forgot'); }}>Forgot password?</a>
        </> : <a href="#" onClick={(e) => { e.preventDefault(); setMode('login'); }}>Back to login</a>}
      </div>
    </div>
  );
}
