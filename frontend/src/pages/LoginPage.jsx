import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card card stack">
        <div className="row" style={{ justifyContent: 'center' }}>
          <span className="brand-mark">QS</span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <h1>Welcome back</h1>
          <p>Log in to manage your repair shop.</p>
        </div>
        {error && <div className="error-banner">{error}</div>}
        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@shop.com"
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? <span className="spinner" /> : 'Log in'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 14 }}>
          New shop?{' '}
          <Link className="muted-link" to="/register">
            Register your shop
          </Link>
        </p>
        <p style={{ textAlign: 'center', fontSize: 12 }}>
          Demo login: demo@quickserve.test / password123 (after running the seed script)
        </p>
      </div>
    </div>
  );
}
