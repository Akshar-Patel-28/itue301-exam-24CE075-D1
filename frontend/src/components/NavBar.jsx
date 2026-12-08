import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-mark">SP</div>
          <div>
            <div className="brand-title">SwiftParcel</div>
            <div className="brand-sub">Courier Dispatch &amp; Tracking</div>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link to="/" className={isActive('/')}>
            {token ? 'Home' : 'Login'}
          </Link>
          {token && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')}>
                My Parcels
              </Link>
            </>
          )}
          {token && role === 'agent' && (
            <Link to="/agent" className={isActive('/agent')}>
              Agent Panel
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          <div className="theme-switcher" role="group" aria-label="Color theme">
            {['light', 'dark', 'system'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`theme-btn ${theme === mode ? 'active' : ''}`}
                onClick={() => setTheme(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>

          {token && (
            <>
              <span className="user-chip">
                {customer?.name || 'User'} ({role})
              </span>
              <button type="button" className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
