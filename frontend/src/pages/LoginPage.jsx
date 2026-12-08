import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { API_BASE_URL } from '../api/config.js';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [accountType, setAccountType] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [consultationFee, setConsultationFee] = useState('500');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    const target =
      role === 'doctor' ? '/doctor' : role === 'admin' ? '/admin' : '/my-appointments';
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let endpoint = '/api/v1/auth/login';
      let payload = { email: email.trim(), password };

      if (mode === 'register') {
        if (accountType === 'doctor') {
          endpoint = '/api/v1/auth/register-doctor';
          payload = {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
            specialization: specialization.trim(),
            consultationFee: Number(consultationFee),
          };
        } else {
          endpoint = '/api/v1/auth/register';
          payload = {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          };
        }
      }

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      login({
        user: data.user,
        token: data.token,
        role: data.user.role,
      });

      const target =
        data.user.role === 'doctor'
          ? '/doctor'
          : data.user.role === 'admin'
            ? '/admin'
            : '/my-appointments';
      navigate(target);
    } catch (err) {
      setError(err.message || 'Unable to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel auth-panel">
      <div className="page-header">
        <div>
          <h1 className="page-title">MediSlot Clinic</h1>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Sign in to book and manage your appointments'
              : `Create a ${accountType} account`}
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
          <>
            <div className="form-field">
              <label htmlFor="auth-account-type">Register As</label>
              <select
                id="auth-account-type"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value)}
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  accountType === 'doctor' ? 'e.g. Dr. Priya Patel' : 'e.g. Aarav Patel'
                }
                required
              />
            </div>
          </>
        )}

        <div className="form-field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@medislot.com"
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
            placeholder="Enter password (min 6 chars)"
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

        {mode === 'register' && accountType === 'doctor' && (
          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="auth-specialization">Specialization</label>
              <input
                id="auth-specialization"
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g. Neurology"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-fee">Consultation Fee (₹100–₹5000)</label>
              <input
                id="auth-fee"
                type="number"
                min={100}
                max={5000}
                value={consultationFee}
                onChange={(e) => setConsultationFee(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : accountType === 'doctor'
                ? 'Create Doctor Account'
                : 'Create Patient Account'}
        </button>
      </form>
    </section>
  );
}
