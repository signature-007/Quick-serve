import { useEffect, useState } from 'react';
import { invoiceApi } from '../api/client';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setInvoices(await invoiceApi.list());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDownload = async (invoice) => {
    setDownloadingId(invoice._id);
    try {
      const token = localStorage.getItem('qs_token');
      const res = await fetch(invoiceApi.pdfUrl(invoice._id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Could not download invoice');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloadingId('');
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
          <h1>Invoices</h1>
          <p>Every invoice generated from a recorded payment.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {invoices.length === 0 ? (
        <div className="card empty-state">No invoices yet. Record a payment from a device page to generate one.</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Device</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id}>
                  <td className="token-chip" style={{ fontSize: 12 }}>
                    {inv.invoiceNumber}
                  </td>
                  <td>{inv.customer?.name}</td>
                  <td>{inv.device?.tokenId}</td>
                  <td>₹{inv.totalAmount}</td>
                  <td>₹{inv.amountPaid}</td>
                  <td>₹{inv.remainingAmount}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-ghost" disabled={downloadingId === inv._id} onClick={() => handleDownload(inv)}>
                      {downloadingId === inv._id ? <span className="spinner" /> : 'Download PDF'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
