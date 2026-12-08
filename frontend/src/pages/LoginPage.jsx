import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    if (mode === 'register' && (!name.trim() || !/^\d{10}$/.test(phone.trim()))) {
      setError('Please enter your full name and a valid 10-digit phone number.');
      return;
    }

    const demoUser = {
      name: mode === 'register' ? name.trim() : email.split('@')[0],
      email: email.trim(),
      role: 'patient',
    };

    login({
      user: demoUser,
      token: 'task1-local-token',
      role: demoUser.role,
    });

    navigate('/my-appointments');
  };

  return (
    <section className="panel auth-panel">
      <div className="page-header">
        <div>
          <h1 className="page-title">MediSlot Clinic</h1>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Sign in to book and manage your appointments'
              : 'Create a patient account'}
          </p>
        </div>
      </div>

      <div className="tab-switch">
        <button
          type="button"
          className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Login
        </button>
        <button
          type="button"
          className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Register
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="form-grid" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <div className="form-field">
            <label htmlFor="auth-name">Full Name</label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Patel"
              required
            />
          </div>
        )}

        <div className="form-field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patient@example.com"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </div>

        {mode === 'register' && (
          <div className="form-field">
            <label htmlFor="auth-phone">Phone (10 digits)</label>
            <input
              id="auth-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              required
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary">
          {mode === 'login' ? 'Sign In' : 'Create Patient Account'}
        </button>
      </form>
    </section>
  );
}
