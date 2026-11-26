import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

function Navbar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));
  const favorites = useSelector((state) => state.favorites || []);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="main-navbar-header">
      <div className="nav-inner-container">
        {/* Brand Logo */}
        <Link to="/" className="nav-brand-logo">
          <span className="brand-icon">💊</span>
          <div className="brand-text">
            <span className="brand-main">PHARMACARE</span>
            <span className="brand-sub">HEALTH & PHARMACY</span>
          </div>
        </Link>

        {/* Primary Navigation Links */}
        <nav className="nav-links-menu">
          <Link
            to="/"
            className={`nav-link-item ${isActive("/") ? "active" : ""}`}
          >
            Home
          </Link>

          <Link
            to="/medicines"
            className={`nav-link-item ${isActive("/medicines") ? "active" : ""}`}
          >
            All Medicines
          </Link>

          <Link
            to="/favorites"
            className={`nav-link-item ${isActive("/favorites") ? "active" : ""}`}
          >
            Wishlist
            {favorites.length > 0 && (
              <span className="nav-counter-badge">{favorites.length}</span>
            )}
          </Link>

          {user && (
            <Link
              to="/add-medicine"
              className={`nav-link-item nav-admin-link ${
                isActive("/add-medicine") ? "active" : ""
              }`}
            >
              ➕ Add Medicine
            </Link>
          )}
        </nav>

        {/* User Auth Section */}
        <div className="nav-auth-actions">
          {!user ? (
            <>
              <Link to="/login" className="nav-btn-login">
                Login
              </Link>
              <Link to="/register" className="nav-btn-register">
                Register
              </Link>
            </>
          ) : (
            <div className="nav-user-logged">
              <span className="nav-user-greeting">
                👋 Hello, <strong>{user.name}</strong>
              </span>
              <Link to="/logout" className="nav-btn-logout">
                Logout
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
