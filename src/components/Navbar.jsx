import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { isAuthorizedAdmin } from "../services/authService";

function Navbar() {
  const location = useLocation();

  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [isAdmin, setIsAdmin] = useState(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("pharma_access_token");
    const isLoggedIn = !!token && localStorage.getItem("isLoggedIn") === "true";
    return isLoggedIn && isAuthorizedAdmin(storedUser?.email, storedUser);
  });

  const favorites = useSelector((state) => state.favorites || []);
  const wishlist = useSelector((state) => state.wishlist || []);
  const cart = useSelector((state) => state.cart || []);

  const totalCartItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  useEffect(() => {
    function updateAuth() {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      const token = localStorage.getItem("pharma_access_token");
      const isLoggedIn = !!token && localStorage.getItem("isLoggedIn") === "true";
      const authorized = isLoggedIn && isAuthorizedAdmin(storedUser?.email, storedUser);

      setUser(storedUser);
      setIsAdmin(authorized);
    }

    window.addEventListener("authChange", updateAuth);
    window.addEventListener("storage", updateAuth);
    return () => {
      window.removeEventListener("authChange", updateAuth);
      window.removeEventListener("storage", updateAuth);
    };
  }, []);

  const isActive = (path) => location.pathname === path;
  const displayName = user?.name ? user.name.replace(/\(Admin\)/i, "").trim() : "Guest";

  return (
    <header className="main-navbar-header">
      <div className="nav-inner-container">
        <Link to="/" className="nav-brand-logo">
          <span className="brand-icon">💊</span>
          <div className="brand-text">
            <span className="brand-main">PHARMACARE</span>
            <span className="brand-sub">HEALTH & PHARMACY</span>
          </div>
        </Link>

        <nav className="nav-links-menu">
          <Link to="/" className={`nav-link-item ${isActive("/") ? "active" : ""}`}>
            Home
          </Link>

          <Link to="/medicines" className={`nav-link-item ${isActive("/medicines") ? "active" : ""}`}>
            Medicines
          </Link>

          <Link to="/favorites" className={`nav-link-item ${isActive("/favorites") ? "active" : ""}`}>
            ⭐ Favorites
            {favorites.length > 0 && <span className="nav-counter-badge">{favorites.length}</span>}
          </Link>

          <Link to="/wishlist" className={`nav-link-item ${isActive("/wishlist") ? "active" : ""}`}>
            ❤️ Wishlist
            {wishlist.length > 0 && <span className="nav-counter-badge">{wishlist.length}</span>}
          </Link>

          <Link to="/orders" className={`nav-link-item ${isActive("/orders") ? "active" : ""}`}>
            📦 Orders
          </Link>

          {/* Exclusive Admin Panel Link: ONLY rendered for Meghana's authenticated admin session */}
          {isAdmin && (
            <Link
              to="/admin"
              className={`nav-link-item nav-admin-link ${location.pathname.startsWith("/admin") ? "active" : ""}`}
            >
              ⚙️ Admin Panel
            </Link>
          )}
        </nav>

        <div className="nav-right-actions">
          <Link to="/cart" className={`nav-cart-pill ${isActive("/cart") ? "active" : ""}`}>
            <span className="cart-icon">🛒</span>
            <span className="cart-text">Cart</span>
            <span className="cart-count-bubble">{totalCartItems}</span>
          </Link>

          <div className="nav-auth-actions">
            {!user ? (
              <div className="nav-auth-buttons">
                <Link to="/login" className="nav-btn-login">
                  Login
                </Link>
                <Link to="/register" className="nav-btn-register">
                  Register
                </Link>
              </div>
            ) : (
              <div className="nav-user-logged">
                <span className={`user-email-badge ${isAdmin ? "admin-profile" : ""}`} title={user.email}>
                  {isAdmin ? `👑 Admin (${displayName})` : `👤 ${displayName}`}
                </span>
                <Link to="/logout" className="nav-btn-logout">
                  Logout
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
