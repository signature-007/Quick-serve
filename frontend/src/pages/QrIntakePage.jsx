import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { customerApi } from '../api/client';

const initial = { name: '', email: '', contact_number: '', device_type: '', device_model: '', issue_description: '' };

export default function QrIntakePage() {
  const { shopId } = useParams();
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setShop(await customerApi.publicShopInfo(shopId));
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [shopId]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await customerApi.qrScan(shopId, {
        customer: { name: form.name, email: form.email, contact_number: form.contact_number },
        device: {
          device_type: form.device_type,
          device_model: form.device_model,
          issue_description: form.issue_description,
        },
      });
      setTokenId(result.token_id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (tokenId) {
    return (
      <div className="auth-wrap">
        <div className="card ticket auth-card stack" style={{ textAlign: 'center' }}>
          <h1>You're all set!</h1>
          <p>Hand your device to the shop staff. Your tracking token is:</p>
          <div className="token-chip" style={{ fontSize: 22, alignSelf: 'center' }}>
            {tokenId}
          </div>
          <p>You'll get WhatsApp updates as your repair progresses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card wide card stack">
        <div style={{ textAlign: 'center' }}>
          <h1>{shop ? shop.shopName : 'Device intake'}</h1>
          <p>{shop ? shop.address : 'Tell us about your device and we\'ll get started.'}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form className="stack" onSubmit={handleSubmit}>
          <h3>Your details</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Full name</label>
              <input required value={form.name} onChange={update('name')} />
            </div>
            <div className="field">
              <label>Contact number</label>
              <input required value={form.contact_number} onChange={update('contact_number')} />
            </div>
            <div className="field">
              <label>Email (optional)</label>
              <input type="email" value={form.email} onChange={update('email')} />
            </div>
          </div>

          <h3>Device details</h3>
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
            <label>What's wrong with it?</label>
            <textarea required rows={3} value={form.issue_description} onChange={update('issue_description')} />
          </div>

          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? <span className="spinner" /> : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
