import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/client';

export default function QrCodePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setData(await dashboardApi.qrCode());
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  return (
    <div className="page container stack">
      <div className="page-header">
        <div>
          <h1>Shop intake QR code</h1>
          <p>Print this and place it at your counter — customers scan it to self-enter their device details.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {data && (
        <div className="card stack" style={{ maxWidth: 420, alignItems: 'center', textAlign: 'center' }}>
          <img src={data.qr_data_url} alt="Shop intake QR code" style={{ width: 260, height: 260, borderRadius: 8 }} />
          <p style={{ wordBreak: 'break-all' }}>{data.intake_url}</p>
        </div>
      )}
    </div>
  );
}
