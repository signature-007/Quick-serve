import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { deviceApi, customerApi, paymentApi } from '../api/client';
import StatusBadge, { DEVICE_STATUSES } from '../components/StatusBadge';

export default function DeviceDetailPage() {
  const { id } = useParams();
  const [device, setDevice] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const [statusForm, setStatusForm] = useState({ status: '', remark: '' });
  const [message, setMessage] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const data = await deviceApi.get(id);
      setDevice(data);
      setStatusForm({ status: data.status, remark: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const runAction = async (fn) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStatusUpdate = (e) => {
    e.preventDefault();
    runAction(async () => {
      await deviceApi.updateStatus({ device_id: id, status: statusForm.status, remark: statusForm.remark });
      setNotice('Status updated and customer notified via WhatsApp.');
      setStatusForm({ ...statusForm, remark: '' });
    });
  };

  const handleConfirmReceipt = () => {
    runAction(async () => {
      await customerApi.confirmReceipt(id);
      setNotice('Receipt confirmed and customer notified.');
    });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    runAction(async () => {
      await customerApi.notify({ customer_id: device.customer._id, message });
      setNotice('Message sent to customer.');
      setMessage('');
    });
  };

  const handleReceivePayment = (e) => {
    e.preventDefault();
    if (!paymentAmount) return;
    runAction(async () => {
      await paymentApi.receive({
        device_id: id,
        payment: { payment_amount: Number(paymentAmount), payment_method: paymentMethod },
      });
      setNotice('Payment recorded and invoice generated.');
      setPaymentAmount('');
    });
  };

  const handleReminder = () => {
    runAction(async () => {
      await paymentApi.reminder(id);
      setNotice('Payment reminder sent.');
    });
  };

  if (loading) {
    return (
      <div className="page container">
        <div className="spinner" />
      </div>
    );
  }

  if (!device) {
    return (
      <div className="page container">
        <div className="error-banner">{error || 'Device not found'}</div>
      </div>
    );
  }

  return (
    <div className="page container stack">
      <Link className="muted-link" to="/customers">
        ← Back to customers
      </Link>

      <div className="page-header">
        <div>
          <div className="row">
            <span className="token-chip">{device.tokenId}</span>
            <StatusBadge status={device.status} />
          </div>
          <h1 style={{ marginTop: 8 }}>
            {device.deviceType} {device.deviceModel ? `- ${device.deviceModel}` : ''}
          </h1>
          <p>
            {device.customer?.name} · {device.customer?.contactNumber}
          </p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="success-banner">{notice}</div>}

      <div className="grid grid-2">
        <div className="card ticket stack">
          <h3>Repair ticket</h3>
          <p>
            <strong style={{ color: 'var(--text)' }}>Issue:</strong> {device.issueDescription}
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Source:</strong> {device.source === 'qr' ? 'QR self-entry' : 'Manual entry'}
          </p>
          <p>
            <strong style={{ color: 'var(--text)' }}>Receipt confirmed:</strong>{' '}
            {device.confirmedAt ? new Date(device.confirmedAt).toLocaleString() : 'Not yet'}
          </p>
          {!device.confirmedAt && (
            <button className="btn btn-ghost" disabled={busy} onClick={handleConfirmReceipt}>
              Confirm device receipt
            </button>
          )}
        </div>

        <div className="card stack">
          <h3>Update status</h3>
          <form className="stack" onSubmit={handleStatusUpdate}>
            <div className="field">
              <label>Status</label>
              <select
                value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
              >
                {DEVICE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Remark (optional, shown to customer)</label>
              <input
                value={statusForm.remark}
                onChange={(e) => setStatusForm({ ...statusForm, remark: e.target.value })}
                placeholder="e.g. Waiting on replacement screen"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              Update & notify customer
            </button>
          </form>
        </div>

        <div className="card stack">
          <h3>Send a message</h3>
          <p>Sends a WhatsApp-style message directly to the customer.</p>
          <form className="stack" onSubmit={handleSendMessage}>
            <div className="field">
              <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message..." />
            </div>
            <button className="btn btn-ghost" type="submit" disabled={busy}>
              Send message
            </button>
          </form>
        </div>

        <div className="card stack">
          <h3>Record payment</h3>
          <p>Recording a payment generates an invoice automatically.</p>
          <form className="stack" onSubmit={handleReceivePayment}>
            <div className="grid grid-2">
              <div className="field">
                <label>Amount</label>
                <input type="number" min="0" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
              </div>
              <div className="field">
                <label>Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option>Cash</option>
                  <option>Card</option>
                  <option>Online</option>
                </select>
              </div>
            </div>
            <div className="row">
              <button className="btn btn-primary" type="submit" disabled={busy}>
                Record payment
              </button>
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={handleReminder}>
                Send payment reminder
              </button>
            </div>
          </form>
          <Link className="muted-link" to="/invoices">
            View invoices →
          </Link>
        </div>
      </div>

      <div className="card stack">
        <h3>Status history</h3>
        {device.statusHistory?.length ? (
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Remark</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {[...device.statusHistory].reverse().map((h, i) => (
                <tr key={i}>
                  <td>
                    <StatusBadge status={h.status} />
                  </td>
                  <td>{h.remark || '—'}</td>
                  <td>{new Date(h.changedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No status changes yet.</p>
        )}
      </div>
    </div>
  );
}
