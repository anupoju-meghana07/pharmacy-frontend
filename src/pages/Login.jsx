import { useState } from "react";
import api from "../services/api";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    // Check if credentials match quick demo roles
    if (cleanEmail === "admin@pharma.com" && (password === "admin123" || password.length >= 4)) {
      const adminUser = { name: "Pharmacy Admin", email: "admin@pharma.com", role: "admin" };
      localStorage.setItem("user", JSON.stringify(adminUser));
      localStorage.setItem("userRole", "admin");
      localStorage.setItem("isAdmin", "true");
      localStorage.setItem("isLoggedIn", "true");
      window.dispatchEvent(new Event("authChange"));
      alert("Logged in as Administrator (Full access to Add, Edit, Delete medicines).");
      navigate("/medicines");
      return;
    }

    if (cleanEmail === "user@pharma.com" && (password === "user123" || password.length >= 4)) {
      const customerUser = { name: "Customer", email: "user@pharma.com", role: "user" };
      localStorage.setItem("user", JSON.stringify(customerUser));
      localStorage.setItem("userRole", "user");
      localStorage.setItem("isAdmin", "false");
      localStorage.setItem("isLoggedIn", "true");
      window.dispatchEvent(new Event("authChange"));
      alert("Logged in as Customer (Browse, Wishlist & View medicines).");
      navigate("/medicines");
      return;
    }

    try {
      const response = await api.get(
        `/users?email=${encodeURIComponent(cleanEmail)}&password=${encodeURIComponent(password)}`
      );

      let loggedUser = null;
      if (response.data && response.data.length > 0) {
        loggedUser = response.data[0];
      } else {
        const allUsers = await api.get("/users");
        const found = allUsers.data.find(
          (u) =>
            u.email &&
            u.email.toLowerCase() === cleanEmail &&
            u.password === password
        );
        if (found) loggedUser = found;
      }

      if (loggedUser) {
        const isAdminUser =
          loggedUser.role === "admin" ||
          cleanEmail.includes("admin") ||
          cleanEmail === "teja@gmail.com";

        const role = isAdminUser ? "admin" : (loggedUser.role || "user");
        loggedUser.role = role;

        localStorage.setItem("user", JSON.stringify(loggedUser));
        localStorage.setItem("userRole", role);
        localStorage.setItem("isAdmin", isAdminUser ? "true" : "false");
        localStorage.setItem("isLoggedIn", "true");
        window.dispatchEvent(new Event("authChange"));

        alert(
          isAdminUser
            ? "Logged in as Administrator (Full access to Add, Edit, Delete medicines)."
            : "Logged in as Customer (Browse, Wishlist & View medicines)."
        );
        navigate("/medicines");
      } else {
        alert("Invalid Credentials! You can use the Quick Demo buttons below to log in as Admin or Customer.");
      }
    } catch (error) {
      console.error(error);
      alert("Login failed. Please check your backend connection.");
    }
  }

  function handleFillAdmin() {
    setEmail("admin@pharma.com");
    setPassword("admin123");
  }

  function handleFillCustomer() {
    setEmail("user@pharma.com");
    setPassword("user123");
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p style={{ textAlign: "center", color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>
          Log in to manage medicines, view prescriptions, and access inventory.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "700", color: "#334155" }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. admin@pharma.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "700", color: "#334155" }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-btn">
            Log In
          </button>

          {/* Quick Demo Fill Buttons (From Reference Project) */}
          <div className="demo-roles-group">
            <button
              type="button"
              className="demo-account-btn admin-demo"
              onClick={handleFillAdmin}
            >
              👑 Fill Admin (admin@pharma.com)
            </button>

            <button
              type="button"
              className="demo-account-btn customer-demo"
              onClick={handleFillCustomer}
            >
              👤 Fill Customer (user@pharma.com)
            </button>
          </div>
        </form>

        <p style={{ marginTop: "20px", textAlign: "center", fontSize: "14px" }}>
          Don't have an account? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
