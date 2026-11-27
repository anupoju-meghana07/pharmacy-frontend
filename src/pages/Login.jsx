import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { loginUser, isAuthorizedAdmin, PRIMARY_ADMIN_EMAIL } from "../services/authService";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        const isAdmin = isAuthorizedAdmin(user.email);
        const finalUser = {
          ...user,
          role: isAdmin ? "admin" : "user"
        };

        localStorage.setItem("user", JSON.stringify(finalUser));
        localStorage.setItem("userRole", finalUser.role);
        localStorage.setItem("isAdmin", isAdmin ? "true" : "false");
        localStorage.setItem("isLoggedIn", "true");

        window.dispatchEvent(new Event("authChange"));

        if (isAdmin) {
          toast.success("👑 Welcome Meghana! Administrator access granted. Admin Panel is now unlocked in your menu.");
        } else {
          toast.success(`👤 Welcome back, ${finalUser.name}!`);
        }

        const destination = location.state?.from?.pathname || (isAdmin ? "/admin" : "/medicines");
        navigate(destination, { replace: true });
      } else {
        toast.error("Invalid Email or Password! Please verify your credentials or use the Quick Demo buttons.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Login encountered an issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFillAdmin() {
    setEmail(PRIMARY_ADMIN_EMAIL);
    setPassword("Megha@123");
    toast.info("Meghana's Admin credentials filled! Click Log In.");
  }

  function handleFillCustomer() {
    setEmail("user@pharma.com");
    setPassword("user123");
    toast.info("Customer credentials filled! Click Log In.");
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p style={{ marginTop: 0, marginBottom: "20px", color: "#64748b", fontSize: "14px" }}>
          Log in to manage prescriptions, track deliveries, view wishlist, or access pharmacy management.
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

        {/* Access Control Notice */}
        <div style={{ marginTop: "20px", padding: "12px 14px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px", color: "#64748b", textAlign: "left" }}>
          <strong style={{ color: "#0f172a" }}>🔒 Access Notice:</strong> Admin Panel privileges are exclusively reserved for Administrator <strong>Meghana</strong> ({PRIMARY_ADMIN_EMAIL}). Multiple users can register and log in as customers with full shopping, cart, wishlist, and order tracking access.
        </div>

        {/* Demo Roles Shortcut Group */}
        <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #e2e8f0" }}>
          <p style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#94a3b8", letterSpacing: "0.5px", marginBottom: "10px" }}>
            ⚡ 1-Click Demo Accounts
          </p>
          <div className="demo-roles-group">
            <button
              type="button"
              className="demo-account-btn admin-demo"
              onClick={handleFillAdmin}
            >
              👑 Fill Admin (Meghana - anupojumeghana07@gmail.com)
            </button>
            <button
              type="button"
              className="demo-account-btn customer-demo"
              onClick={handleFillCustomer}
            >
              👤 Fill Customer (user@pharma.com)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
