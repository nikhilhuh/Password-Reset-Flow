import React, { useState, useEffect } from 'react';
import { Mail, Lock, UserPlus, LogIn, AlertCircle, Sparkles } from 'lucide-react';
import Dashboard from './components/Dashboard';

const API_BASE_URL = 'http://localhost:5001/api';

export default function App() {
  const [currentView, setCurrentView] = useState('login'); // 'login', 'register', 'forgot', 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [users, setUsers] = useState([]);
  const [lastEmail, setLastEmail] = useState(null);
  
  // Toast notifications
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Fetch users list from the backend for the live dashboard
  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/debug/users`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  // Check for reset token in URL params on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      setResetToken(token);
      setCurrentView('reset');
      // Clear URL parameter so refreshing doesn't lock view
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    fetchUsers();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Registration failed', 'error');
      } else {
        showToast('Account registered successfully!');
        setEmail('');
        setPassword('');
        setCurrentView('login');
        fetchUsers();
      }
    } catch (err) {
      showToast('Network error during registration', 'error');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Login failed', 'error');
      } else {
        showToast(`Welcome back, ${data.email}!`);
        setPassword('');
      }
    } catch (err) {
      showToast('Network error during login', 'error');
    }
  };

  const handleInsecureForgot = async () => {
    if (!email) {
      showToast('Please enter your email address first', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password-insecure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Insecure recovery failed', 'error');
      } else {
        showToast('Password sent! Check the console or simulated inbox.');
        if (data.emailContent) {
          setLastEmail({
            to: email,
            subject: 'Your Password',
            body: data.emailContent
          });
        }
      }
    } catch (err) {
      showToast('Network error', 'error');
    }
  };

  const handleSecureForgot = async () => {
    if (!email) {
      showToast('Please enter your email address first', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password-secure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Secure recovery failed', 'error');
      } else {
        showToast('Reset link generated! Check the simulated inbox.');
        if (data.emailContent) {
          setLastEmail({
            to: email,
            subject: 'Reset Your Password',
            body: data.emailContent
          });
        }
      }
    } catch (err) {
      showToast('Network error', 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword: password })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Password reset failed', 'error');
      } else {
        showToast('Password reset successful! Please login with your new password.');
        setPassword('');
        setConfirmPassword('');
        setResetToken('');
        setCurrentView('login');
        fetchUsers();
      }
    } catch (err) {
      showToast('Network error', 'error');
    }
  };

  return (
    <>
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <Sparkles size={22} style={{ color: 'var(--primary)' }} />
          <span>AuthFlow Demo</span>
        </div>
        <div className="nav-links">
          <button 
            className={`btn-nav ${currentView === 'login' ? 'active' : ''}`}
            onClick={() => { setCurrentView('login'); setPassword(''); }}
          >
            Login
          </button>
          <button 
            className={`btn-nav ${currentView === 'register' ? 'active' : ''}`}
            onClick={() => { setCurrentView('register'); setPassword(''); }}
          >
            Register
          </button>
          <button 
            className={`btn-nav ${currentView === 'forgot' ? 'active' : ''}`}
            onClick={() => { setCurrentView('forgot'); }}
          >
            Forgot Password
          </button>
        </div>
      </nav>

      {/* Main Responsive Grid Layout */}
      <main className="main-container">
        {/* Left Side: Auth Interactive Panels */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {currentView === 'login' && (
            <div className="card">
              <h2 className="card-title">Login Account</h2>
              <p className="card-subtitle">Verify user details and sign in using secure hashed matching</p>
              
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div className="input-container">
                    <Mail size={18} className="input-icon" />
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="you@example.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div className="input-container">
                    <Lock size={18} className="input-icon" />
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <LogIn size={18} /> Sign In
                </button>
              </form>
            </div>
          )}

          {currentView === 'register' && (
            <div className="card">
              <h2 className="card-title">Create Account</h2>
              <p className="card-subtitle">Registering saves both a plain and bcrypt-hashed value for testing comparisons</p>
              
              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div className="input-container">
                    <Mail size={18} className="input-icon" />
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="you@example.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div className="input-container">
                    <Lock size={18} className="input-icon" />
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <UserPlus size={18} /> Register User
                </button>
              </form>
            </div>
          )}

          {currentView === 'forgot' && (
            <div className="card">
              <h2 className="card-title">Recover Password</h2>
              <p className="card-subtitle">Submit email address to test the two distinct recovery methods</p>
              
              <div className="form-group">
                <label className="form-label">Registered Email</label>
                <div className="input-container">
                  <Mail size={18} className="input-icon" />
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="you@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="banner banner-warning">
                <AlertCircle size={20} className="banner-icon" />
                <div>
                  Select either recovery flow below to observe how the backend generates and formats recovery data.
                </div>
              </div>

              <div className="dual-btn-group">
                <button 
                  className="btn-danger-outline"
                  onClick={handleInsecureForgot}
                >
                  ⚠️ Insecure Reset Demo
                </button>
                <button 
                  className="btn-success-outline"
                  onClick={handleSecureForgot}
                >
                  🔒 Production Reset Demo
                </button>
              </div>
            </div>
          )}

          {currentView === 'reset' && (
            <div className="card">
              <h2 className="card-title">Reset Password</h2>
              <p className="card-subtitle">Enter a new secure password to update user records via secure token validation</p>
              
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label className="form-label">Token (Detected)</label>
                  <div className="input-container">
                    <input 
                      type="text" 
                      className="form-input" 
                      style={{ paddingLeft: '1rem', fontFamily: 'var(--font-mono)' }}
                      value={resetToken}
                      disabled
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div className="input-container">
                    <Lock size={18} className="input-icon" />
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <div className="input-container">
                    <Lock size={18} className="input-icon" />
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  Save New Password
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Right Side: Live Educational Dashboard */}
        <section>
          <Dashboard 
            users={users} 
            refreshUsers={fetchUsers} 
            lastEmail={lastEmail}
          />
        </section>
      </main>

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}
