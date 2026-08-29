import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="auth-wrap">
      <div className="stack" style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p>That page doesn't exist.</p>
        <Link className="muted-link" to="/">
          Go home →
        </Link>
      </div>
    </div>
  );
}
