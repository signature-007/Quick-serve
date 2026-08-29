import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { shopOwner, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-wrap">
        <div className="spinner" />
      </div>
    );
  }

  if (!shopOwner) return <Navigate to="/login" replace />;

  return children;
}
