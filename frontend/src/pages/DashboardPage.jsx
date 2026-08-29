import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi, deviceApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentDevices, setRecentDevices] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [dashboard, devices] = await Promise.all([dashboardApi.get(), deviceApi.list()]);
        setStats(dashboard);
        setRecentDevices(devices.slice(0, 6));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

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
          <h1>Dashboard</h1>
          <p>This month at a glance.</p>
        </div>
        <Link className="btn btn-primary" to="/customers/new">
          + New intake
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="grid grid-3">
        <div className="card stat-card">
          <div className="stat-label">Customers this month</div>
          <div className="stat-value">{stats.monthly_customers}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Total sales collected</div>
          <div className="stat-value">₹{stats.total_sales}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Completed services</div>
          <div className="stat-value">{stats.completed_services}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Pending services</div>
          <div className="stat-value">{stats.pending_services}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Advance collection pending</div>
          <div className="stat-value">₹{stats.advance_collection}</div>
        </div>
      </div>

      <div className="card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3>Recent intakes</h3>
          <Link className="muted-link" to="/customers">
            View all customers →
          </Link>
        </div>
        {recentDevices.length === 0 ? (
          <div className="empty-state">No devices yet. Start with a new intake.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Customer</th>
                <th>Device</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentDevices.map((d) => (
                <tr key={d._id}>
                  <td>
                    <Link className="token-chip" to={`/devices/${d._id}`}>
                      {d.tokenId}
                    </Link>
                  </td>
                  <td>{d.customer?.name}</td>
                  <td>
                    {d.deviceType} {d.deviceModel ? `- ${d.deviceModel}` : ''}
                  </td>
                  <td>
                    <StatusBadge status={d.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
