import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initial = {
  name: '',
  email: '',
  contact_number: '',
  password: '',
  shop_name: '',
  address: '',
  shop_opening_hours: '',
  services_offered: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register({
        owner_details: {
          name: form.name,
          email: form.email,
          contact_number: form.contact_number,
        },
        shop_details: {
          shop_name: form.shop_name,
          address: form.address,
          shop_opening_hours: form.shop_opening_hours,
          services_offered: form.services_offered
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        password: form.password,
      });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card wide card stack">
        <div style={{ textAlign: 'center' }}>
          <h1>Register your shop</h1>
          <p>Set up Quick Serve for your repair shop in a minute.</p>
        </div>
        {error && <div className="error-banner">{error}</div>}
        <form className="stack" onSubmit={handleSubmit}>
          <div className="grid grid-2">
            <div className="field">
              <label>Owner full name</label>
              <input required value={form.name} onChange={update('name')} />
            </div>
            <div className="field">
              <label>Contact number</label>
              <input required value={form.contact_number} onChange={update('contact_number')} placeholder="+91..." />
            </div>
            <div className="field">
              <label>Email address</label>
              <input required type="email" value={form.email} onChange={update('email')} />
            </div>
            <div className="field">
              <label>Password</label>
              <input required type="password" minLength={6} value={form.password} onChange={update('password')} />
            </div>
            <div className="field">
              <label>Shop name</label>
              <input required value={form.shop_name} onChange={update('shop_name')} />
            </div>
            <div className="field">
              <label>Shop opening hours</label>
              <input value={form.shop_opening_hours} onChange={update('shop_opening_hours')} placeholder="9:00 AM - 6:00 PM" />
            </div>
          </div>
          <div className="field">
            <label>Shop address</label>
            <input required value={form.address} onChange={update('address')} />
          </div>
          <div className="field">
            <label>Services offered (comma separated)</label>
            <input value={form.services_offered} onChange={update('services_offered')} placeholder="Laptop Repair, Diagnostics" />
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? <span className="spinner" /> : 'Create shop account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 14 }}>
          Already registered?{' '}
          <Link className="muted-link" to="/login">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
