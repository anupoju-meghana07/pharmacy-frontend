import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { registerUser } from "../services/authService";

function Register() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e) {
    setUser({
      ...user,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user.name.trim() || !user.email.trim() || !user.password) {
      toast.warning("Please fill in all registration fields.");
      return;
    }

    try {
      setIsSubmitting(true);
      await registerUser({
        name: user.name,
        email: user.email,
        password: user.password
      });

      toast.success("Registration Successful! 🎉 Please log in with your credentials.");
      navigate("/login");
    } catch (error) {
      toast.error(error.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p style={{ marginTop: 0, marginBottom: "20px", color: "#64748b", fontSize: "14px" }}>
          Sign up to save prescriptions, manage cart orders, and access clinical pharmacy services.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", textAlign: "left", fontSize: "13px", fontWeight: "700", marginBottom: "4px" }}>
            Full Name
          </label>
          <input
            type="text"
            name="name"
            placeholder="e.g. Megha Anupoju"
            value={user.name}
            onChange={handleChange}
            required
          />

          <label style={{ display: "block", textAlign: "left", fontSize: "13px", fontWeight: "700", marginBottom: "4px" }}>
            Email Address
          </label>
          <input
            type="email"
            name="email"
            placeholder="e.g. megha@gmail.com"
            value={user.email}
            onChange={handleChange}
            required
          />

          <label style={{ display: "block", textAlign: "left", fontSize: "13px", fontWeight: "700", marginBottom: "4px" }}>
            Password
          </label>
          <input
            type="password"
            name="password"
            placeholder="Create secure password"
            value={user.password}
            onChange={handleChange}
            required
          />

          <button type="submit" className="auth-btn" disabled={isSubmitting}>
            {isSubmitting ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p style={{ marginTop: "18px" }}>
          Already have an account? <Link to="/login" style={{ color: "#059669", fontWeight: "700" }}>Log in here</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
