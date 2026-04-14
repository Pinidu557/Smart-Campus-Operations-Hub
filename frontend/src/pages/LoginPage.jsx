import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../App';
import { api } from '../api';
import { Mail, Lock, User, Calendar } from 'lucide-react';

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
    <div className="login-page-wrapper">
      <div className="login-card-container">
        <div className="login-branding">
          <img 
            src="https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
            alt="Campus" 
            className="login-branding-image"
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/800x1200/94ac51/ffffff?text=Smart+Campus";
            }}
          />
          <div className="login-logo">
            <h2>Smart Campus Hub</h2>
            {/* <p className="login-tagline"></p> */}
          </div>
        </div>
        <div className="login-form-section">
          <form className="login-form-modern" onSubmit={submit}>
            <h2>Login</h2>
            <p className="login-subtitle">Welcome back to Smart Campus Hub!</p>
            
            <div className="input-group">
              <label>Email</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={20} />
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="your.email@example.com"
                />
              </div>
            </div>
            
            <div className="input-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="Enter your password"
                />
              </div>
            </div>
            
            {error && <p className="error-message">{error}</p>}
            
            <button type="submit" className="login-submit-btn">Sign In</button>
            
            <p style={{ textAlign: 'center', marginTop: '1rem' }}>
              Don't have an account? <Link to="/register" style={{ color: '#059669', fontWeight: '600' }}>Create account</Link>
            </p>
            
            <div className="demo-accounts">
              <strong>Demo accounts:</strong>
              <p>admin@campus.local / admin123</p>
              <p>user@campus.local / user123</p>
              <p>tech@campus.local / tech123</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
