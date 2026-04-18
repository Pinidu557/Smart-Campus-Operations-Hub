import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { api, getGoogleLoginUrl } from '../api';
import { Mail, Lock, User, Calendar } from 'lucide-react';

export default function LoginPage() {
  const { setUser } = useContext(AppContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@campus.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if this is an OAuth2 callback from backend
    const urlParams = new URLSearchParams(window.location.search);
    const oauth2Success = urlParams.get('oauth2_success');
    const userDataParam = urlParams.get('user');
    const oauth2Error = urlParams.get('error');

    if (oauth2Success === 'true' && userDataParam) {
      try {
        const userData = JSON.parse(decodeURIComponent(userDataParam));
        setUser(userData);
        navigate('/');
      } catch (err) {
        setError('Failed to parse user data from OAuth2');
      }
    } else if (oauth2Error) {
      setError('OAuth2 authentication failed');
    }
  }, [navigate, setUser]);

  const handleGoogleLogin = () => {
    window.location.href = getGoogleLoginUrl();
  };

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
            
            <div className="oauth-divider">
              <span>OR</span>
            </div>
            
            <button 
              type="button" 
              className="google-login-btn"
              onClick={handleGoogleLogin}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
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
