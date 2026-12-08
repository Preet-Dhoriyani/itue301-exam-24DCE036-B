import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={
            token
              ? role === 'doctor'
                ? '/doctor'
                : role === 'admin'
                  ? '/admin'
                  : '/my-appointments'
              : '/'
          }
          className="brand"
        >
          <span className="brand-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span>MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!token ? (
            <Link
              to="/"
              className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}
            >
              Login
            </Link>
          ) : (
            <>
              {role === 'patient' && (
                <>
                  <Link
                    to="/book"
                    className={location.pathname === '/book' ? 'nav-link active' : 'nav-link'}
                  >
                    Book Appointment
                  </Link>
                  <Link
                    to="/my-appointments"
                    className={
                      location.pathname === '/my-appointments' ? 'nav-link active' : 'nav-link'
                    }
                  >
                    My Appointments
                  </Link>
                </>
              )}
              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  className={location.pathname === '/doctor' ? 'nav-link active' : 'nav-link'}
                >
                  Doctor Panel
                </Link>
              )}
              {role === 'admin' && (
                <Link
                  to="/admin"
                  className={location.pathname === '/admin' ? 'nav-link active' : 'nav-link'}
                >
                  Admin Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-badge">
              {user?.name || 'User'} ({role})
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
