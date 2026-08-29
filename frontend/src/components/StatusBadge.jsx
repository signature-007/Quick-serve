const STATUS_COLORS = {
  'Awaiting Repair': 'var(--text-muted)',
  'In Progress': 'var(--blue)',
  'Awaiting Parts': 'var(--accent)',
  'On Hold': 'var(--red)',
  'Repair Completed': 'var(--teal)',
  Delivered: 'var(--violet)',
};

export const DEVICE_STATUSES = Object.keys(STATUS_COLORS);

export default function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || 'var(--text-muted)';
  return (
    <span className="badge" style={{ color, background: `${color}1a`, border: `1px solid ${color}55` }}>
      {status}
    </span>
  );
}
