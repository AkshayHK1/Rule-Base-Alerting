import { Link, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'

const Navbar = ({ user, onLogout }) => {
  const location = useLocation()

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      onLogout()
      toast.info('Logged out successfully')
    }
  }

  const isActive = (path) => {
    return location.pathname === path ? 'active' : ''
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-gradient-primary shadow-lg">
      <div className="container">
        <Link className="navbar-brand fw-bold fs-4" to="/dashboard">
          <i className="bi bi-shield-lock me-2"></i>
          Data Access Audit
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/dashboard')}`} to="/dashboard">
                <i className="bi bi-speedometer2 me-1"></i>
                Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/alerts')}`} to="/alerts">
                <i className="bi bi-exclamation-triangle me-1"></i>
                Alerts
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/rules')}`} to="/rules">
                <i className="bi bi-list-check me-1"></i>
                Rules
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/exceptions')}`} to="/exceptions">
                <i className="bi bi-patch-exclamation me-1"></i>
                Exceptions
              </Link>
            </li>
            {user.role === 'Admin' && (
              <li className="nav-item">
                <Link className={`nav-link ${isActive('/users')}`} to="/users">
                  <i className="bi bi-people me-1"></i>
                  Users
                </Link>
              </li>
            )}
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/reports')}`} to="/reports">
                <i className="bi bi-file-earmark-bar-graph me-1"></i>
                Reports
              </Link>
            </li>
          </ul>
          <ul className="navbar-nav">
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
              >
                <i className="bi bi-person-circle me-1"></i>
                {user.username}
                {user.role === 'Admin' && <span className="badge bg-light text-dark ms-2">Admin</span>}
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li><Link className="dropdown-item" to="/profile"><i className="bi bi-person me-2"></i>Profile</Link></li>
                <li><hr className="dropdown-divider" /></li>
                <li><button className="dropdown-item text-danger" onClick={handleLogout}><i className="bi bi-box-arrow-right me-2"></i>Logout</button></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
