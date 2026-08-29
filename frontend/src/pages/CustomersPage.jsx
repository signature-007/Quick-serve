import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customerApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const load = async () => {
    try {
      const data = await customerApi.list();
      setCustomers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleConfirm = async (deviceId) => {
    setBusyId(deviceId);
    try {
      await customerApi.confirmReceipt(deviceId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return (
      <div className="page container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="page container stack">
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p>Every customer and their devices.</p>
        </div>
        <Link className="btn btn-primary" to="/customers/new">
          + New intake
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {customers.length === 0 ? (
        <div className="card empty-state">No customers yet. Add your first intake to get started.</div>
      ) : (
        <div className="stack">
          {customers.map((c) => (
            <div className="card stack" key={c._id}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <h3>{c.name}</h3>
                  <p>
                    {c.contactNumber}
                    {c.email ? ` · ${c.email}` : ''}
                  </p>
                </div>
              </div>
              {c.devices?.length > 0 && (
                <table>
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Device</th>
                      <th>Status</th>
                      <th>Received?</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.devices.map((d) => (
                      <tr key={d._id}>
                        <td>
                          <Link className="token-chip" to={`/devices/${d._id}`}>
                            {d.tokenId}
                          </Link>
                        </td>
                        <td>
                          {d.deviceType} {d.deviceModel ? `- ${d.deviceModel}` : ''}
                        </td>
                        <td>
                          <StatusBadge status={d.status} />
                        </td>
                        <td>{d.confirmedAt ? 'Confirmed' : 'Pending'}</td>
                        <td style={{ textAlign: 'right' }}>
                          {!d.confirmedAt && (
                            <button
                              className="btn btn-ghost"
                              disabled={busyId === d._id}
                              onClick={() => handleConfirm(d._id)}
                            >
                              {busyId === d._id ? <span className="spinner" /> : 'Confirm receipt'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
