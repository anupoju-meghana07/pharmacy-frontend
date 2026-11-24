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
    try {
      const response = await api.get(
        `/users?email=${encodeURIComponent(cleanEmail)}&password=${encodeURIComponent(password)}`
      );
      if (response.data && response.data.length > 0) {
        localStorage.setItem("user", JSON.stringify(response.data[0]));
        navigate("/");
        window.location.reload();
      } else {
        // Fallback filter in case JSON Server version doesn't support query parameters directly
        const allUsers = await api.get("/users");
        const found = allUsers.data.find(
          (u) =>
            u.email &&
            u.email.toLowerCase() === cleanEmail &&
            u.password === password
        );
        if (found) {
          localStorage.setItem("user", JSON.stringify(found));
          navigate("/");
          window.location.reload();
        } else {
          alert("Invalid Credentials");
        }
      }
    } catch (error) {
      console.error(error);
      alert("Login failed. Please check your backend connection.");
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="auth-btn">
            Login
          </button>
        </form>
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
