import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';

export default function LoginPage() {
  const { setUser } = useContext(AppContext);
  const [email, setEmail] = useState('admin@campus.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setUser(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-shell">
      <form className="card login-card" onSubmit={submit}>
        <h1>Smart Campus Operations Hub</h1>
        <p className="muted">PAF 2026 demo-ready login</p>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <button type="submit">Sign In</button>
        <div className="hint-box">
          <strong>Demo accounts:</strong>
          <p>admin@campus.local / admin123</p>
          <p>user@campus.local / user123</p>
          <p>tech@campus.local / tech123</p>
        </div>
      </form>
    </div>
  );
}
