import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { shopOwner, logout } = useAuth();
  const navigate = useNavigate();

  if (!shopOwner) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark">QS</span>
          Quick Serve
        </div>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Dashboard
          </NavLink>
          <NavLink to="/customers" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Customers
          </NavLink>
          <NavLink to="/customers/new" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            New Intake
          </NavLink>
          <NavLink to="/invoices" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Invoices
          </NavLink>
          <NavLink to="/qr" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Shop QR
          </NavLink>
        </nav>
        <div className="row">
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{shopOwner.shopName}</span>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
