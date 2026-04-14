import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../App';
import { api } from '../api';
import { Mail, Lock, User, Calendar } from 'lucide-react';

export default function RegisterPage() {
  const { setUser } = useContext(AppContext);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'USER'
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          role: formData.role
        })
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
            <h2>UniConnect</h2>
            {/* <p className="login-tagline">Visual</p> */}
          </div>
        </div>
        <div className="login-form-section">
          <form className="login-form-modern" onSubmit={submit}>
            <h2>Create your account</h2>
            <p className="login-subtitle">Welcome back! Please enter your details.</p>
            
            <div className="input-group">
              <div className="input-wrapper">
                <User className="input-icon" size={20} />
                <input 
                  type="text" 
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Full name"
                  required
                />
              </div>
            </div>
            
            <div className="input-group">
              <div className="input-wrapper">
                <Mail className="input-icon" size={20} />
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                  required
                />
              </div>
            </div>
            
            <div className="input-group">
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <div className="input-wrapper">
                <Calendar className="input-icon" size={20} />
                <input 
                  type="password" 
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  required
                />
              </div>
            </div>
            
            {error && <p className="error-message">{error}</p>}
            
            <button type="submit" className="login-submit-btn">Register</button>
            
            <p style={{ textAlign: 'center', marginTop: '1rem' }}>
              Already have an account? <Link to="/login" style={{ color: '#0a7c0e', fontWeight: '600' }}>Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
