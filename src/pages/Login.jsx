import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { loginUser } from "../services/authService";

function Login() {
  const navigate = useNavigate();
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
        const isAdmin =
          user.role === "admin" ||
          cleanEmail.toLowerCase().includes("admin") ||
          cleanEmail.toLowerCase() === "teja@gmail.com";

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
          toast.success("👑 Logged in as Administrator! Full access granted.");
        } else {
          toast.success(`👤 Welcome back, ${finalUser.name}!`);
        }

        navigate(isAdmin ? "/admin" : "/medicines");
      } else {
        toast.error("Invalid Email or Password! Try using the Quick Demo buttons below.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Login encountered an error. Please try using Quick Demo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFillAdmin() {
    setEmail("admin@pharma.com");
    setPassword("admin123");
    toast.info("Admin credentials filled! Click Log In.");
  }

  function handleFillCustomer() {
    setEmail("user@pharma.com");
    setPassword("user123");
    toast.info("Customer credentials filled! Click Log In.");
  }

  function handleFillMegha() {
    setEmail("anupojumeghana07@gmail.com");
    setPassword("Megha@123");
    toast.info("Megha's credentials filled! Click Log In.");
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p style={{ marginTop: 0, marginBottom: "20px", color: "#64748b", fontSize: "14px" }}>
          Log in to manage your medical prescriptions, view wishlist, or access admin controls.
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

        {/* Demo Roles Shortcut Group */}
        <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid #e2e8f0" }}>
          <p style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#94a3b8", letterSpacing: "0.5px", marginBottom: "10px" }}>
            ⚡ 1-Click Demo Logins
          </p>
          <div className="demo-roles-group">
            <button
              type="button"
              className="demo-account-btn admin-demo"
              onClick={handleFillAdmin}
            >
              👑 Fill Admin (admin@pharma.com / admin123)
            </button>
            <button
              type="button"
              className="demo-account-btn customer-demo"
              onClick={handleFillCustomer}
            >
              👤 Fill Customer (user@pharma.com / user123)
            </button>
            <button
              type="button"
              className="demo-account-btn customer-demo"
              onClick={handleFillMegha}
            >
              👤 Fill Megha (anupojumeghana07@gmail.com / Megha@123)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
