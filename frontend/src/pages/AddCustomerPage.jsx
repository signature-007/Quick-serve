import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerApi } from '../api/client';

const initial = {
  name: '',
  email: '',
  contact_number: '',
  device_type: '',
  device_model: '',
  issue_description: '',
  total_amount: '',
  advance_amount: '',
};

export default function AddCustomerPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      const result = await customerApi.add({
        customer: {
          name: form.name,
          email: form.email,
          contact_number: form.contact_number,
        },
        device: {
          device_type: form.device_type,
          device_model: form.device_model,
          issue_description: form.issue_description,
        },
        payment: {
          total_amount: form.total_amount ? Number(form.total_amount) : undefined,
          advance_amount: form.advance_amount ? Number(form.advance_amount) : undefined,
        },
      });
      setSuccess(`Saved! Token ID: ${result.token_id}`);
      setForm(initial);
      setTimeout(() => navigate(`/devices/${result.device_id}`), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page container">
      <div className="page-header">
        <div>
          <h1>New intake</h1>
          <p>Manually register a customer and their device.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        {error && (
          <div className="error-banner" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}
        {success && (
          <div className="success-banner" style={{ marginBottom: 16 }}>
            {success}
          </div>
        )}
        <form className="stack" onSubmit={handleSubmit}>
          <h3>Customer</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Full name</label>
              <input required value={form.name} onChange={update('name')} />
            </div>
            <div className="field">
              <label>Contact number</label>
              <input required value={form.contact_number} onChange={update('contact_number')} placeholder="+91..." />
            </div>
            <div className="field">
              <label>Email (optional)</label>
              <input type="email" value={form.email} onChange={update('email')} />
            </div>
          </div>

          <h3>Device</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Device type</label>
              <input required value={form.device_type} onChange={update('device_type')} placeholder="Laptop, Desktop..." />
            </div>
            <div className="field">
              <label>Model / serial number</label>
              <input value={form.device_model} onChange={update('device_model')} />
            </div>
          </div>
          <div className="field">
            <label>Issue description</label>
            <textarea required rows={3} value={form.issue_description} onChange={update('issue_description')} />
          </div>

          <h3>Payment (optional)</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Total amount</label>
              <input type="number" min="0" value={form.total_amount} onChange={update('total_amount')} />
            </div>
            <div className="field">
              <label>Advance collected</label>
              <input type="number" min="0" value={form.advance_amount} onChange={update('advance_amount')} />
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? <span className="spinner" /> : 'Save intake'}
          </button>
        </form>
      </div>
    </div>
  );
}
