import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { loginUser, isAuthorizedAdmin, PRIMARY_ADMIN_EMAIL } from "../services/authService";
import { hasBackendConnection, getFavoritesApi, getWishlistApi, getCartApi } from "../services/api";
import { setFavorites } from "../features/favoritesSlice";
import { setWishlist } from "../features/wishlistSlice";
import { setCart } from "../features/cartSlice";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function syncCustomerLists() {
    if (!hasBackendConnection()) {
      return;
    }
    try {
      const [favs, wish, cartItems] = await Promise.all([
        getFavoritesApi(),
        getWishlistApi(),
        getCartApi(),
      ]);
      if (Array.isArray(favs)) dispatch(setFavorites(favs));
      if (Array.isArray(wish)) dispatch(setWishlist(wish));
      if (Array.isArray(cartItems)) dispatch(setCart(cartItems));
    } catch {
      // Non-blocking sync
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toast.warning("Please enter both email and password.");
      return;
    }

    try {
      setIsSubmitting(true);
      const user = await loginUser(cleanEmail, password);

      if (user) {
        await syncCustomerLists();
        const isAdmin = isAuthorizedAdmin(user.email, user);

        if (isAdmin) {
          toast.success(`👑 Welcome back, ${user.name}! Exclusive Admin Panel unlocked.`);
        } else {
          toast.success(`👤 Welcome back, ${user.name}!`);
        }

        const rawFrom = location.state?.from;
        const fromPath = typeof rawFrom === "string" ? rawFrom : rawFrom?.pathname;
        const destination = fromPath || (isAdmin ? "/admin" : "/medicines");
        navigate(destination, { replace: true });
      } else {
        toast.error("Invalid Email or Password! Please verify your credentials.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Login encountered an issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFillCustomer() {
    setEmail("user@pharma.com");
    setPassword("user123");
    toast.info("Demo Customer credentials filled! Click Log In.");
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p style={{ marginTop: 0, marginBottom: "20px", color: "#64748b", fontSize: "14px" }}>
          Log in to manage prescriptions, track deliveries, view wishlist, or access authorized pharmacy inventory controls.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", textAlign: "left", fontSize: "13px", fontWeight: "700", marginBottom: "4px" }}>
            Email Address
          </label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label style={{ display: "block", textAlign: "left", fontSize: "13px", fontWeight: "700", marginBottom: "4px" }}>
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="auth-btn" disabled={isSubmitting}>
            {isSubmitting ? "Logging In..." : "Log In"}
          </button>
        </form>

        <p style={{ marginTop: "18px" }}>
          Don't have an account? <Link to="/register" style={{ color: "#059669", fontWeight: "700" }}>Register here</Link>
        </p>

        {/* Access Control Notice (Admin password is never exposed publicly) */}
        <div style={{ marginTop: "20px", padding: "12px 14px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px", color: "#64748b", textAlign: "left" }}>
          <strong style={{ color: "#0f172a" }}>🔒 Access Notice:</strong> Enterprise Admin Panel & Inventory controls are exclusively restricted to Administrator <strong>Meghana</strong> ({PRIMARY_ADMIN_EMAIL}). Registered customers receive full storefront access for cart, favorites, wishlist, and FEFO-verified order tracking.
        </div>

        {/* Customer Demo Account Helper */}
        <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #e2e8f0" }}>
          <p style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#94a3b8", letterSpacing: "0.5px", marginBottom: "10px" }}>
            ⚡ Quick Customer Demo
          </p>
          <div className="demo-roles-group">
            <button
              type="button"
              className="demo-account-btn customer-demo"
              onClick={handleFillCustomer}
            >
              👤 Fill Customer Account (user@pharma.com)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
