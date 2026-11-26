import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, adminOnly = false }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = localStorage.getItem("userRole") || (user && user.role) || "user";
  const isLoggedIn = !!user || localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && userRole !== "admin") {
    alert("Access Denied: Only Admins have permission to add, edit, or manage medicines.");
    return <Navigate to="/medicines" replace />;
  }

  return children;
}

export default ProtectedRoute;
