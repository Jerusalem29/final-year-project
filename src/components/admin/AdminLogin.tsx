import React, { useState } from 'react';
import { FaEnvelope, FaLock, FaSignInAlt, FaShieldAlt, FaUserShield } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import './AdminLogin.css';

interface AdminLoginProps {
  /** Optional; session is driven by AuthContext after login. */
  onLogin?: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, logout } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await login(email, password);
      if (!result.ok) {
        setError('Invalid email or password');
        return;
      }
      if (result.role === 'student') {
        logout();
        setError('This portal is for lecturers and department head only. Use the main Login page for student accounts.');
        return;
      }
      setError('');
      onLogin?.();
    } catch (err) {
      setError('Login failed. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-icon-wrapper">
            <FaUserShield className="admin-icon" />
          </div>
          <h1>Lecturer &amp; head portal</h1>
          <p>Sign in with your staff account (not the student login).</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label><FaEnvelope /> Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          
          <div className="admin-form-group">
            <label><FaLock /> Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '15px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                {showPassword ? '👁' : '👁'}
              </button>
            </div>
          </div>
          
          <div className="admin-credentials-hint">
            <p>Demo lecturer: lecturer@haramaya.edu / password</p>
            <p style={{ marginTop: 8, fontSize: 12, opacity: 0.9 }}>
              Head: head@haramaya.edu (password is set in head settings, default &quot;password&quot;)
            </p>
          </div>
          
          {error && <div className="admin-error">{error}</div>}
          
          <button 
            type="submit" 
            className={`admin-login-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="loading-spinner"></div>
                Authenticating...
              </>
            ) : (
              <>
                <FaSignInAlt />
                Sign in to lecturer dashboard
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;