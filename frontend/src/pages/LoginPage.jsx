import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { api } from '../api';
import { Mail, Lock, User, Calendar } from 'lucide-react';

export default function LoginPage() {
  const { setUser } = useContext(AppContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@campus.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthSuccess = params.get('oauth2_success');
    const oauthError = params.get('oauth2_error');
    const userData = params.get('user');

    if (oauthSuccess === 'true' && userData) {
      try {
        const user = JSON.parse(decodeURIComponent(userData));
        setUser(user);
        navigate('/dashboard');
      } catch (e) {
        setError('Failed to parse user data');
      }
    } else if (oauthError === 'true') {
      const errorMsg = params.get('error') || 'OAuth login failed';
      setError(errorMsg);
    }
  }, [setUser, navigate]);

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

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:8095/oauth2/authorization/google';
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
            
            <div className="oauth-divider">
              <span>or</span>
            </div>
            
            <button 
              type="button" 
              className="google-login-btn"
              onClick={handleGoogleLogin}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.64 9.2c0-.637-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.715H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.159 6.656 3.58 9 3.58z" fill="#EA4335"/>
              </svg>
              Sign in with Google
            </button>
            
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
