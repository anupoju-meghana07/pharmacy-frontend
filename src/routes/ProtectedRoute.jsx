import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";

function ProtectedRoute({ children, adminOnly = false }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = localStorage.getItem("userRole") || (user && user.role) || "user";
  const isLoggedIn = !!user || localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    toast.warning("Please log in to access this page.");
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && userRole !== "admin") {
    toast.error("Access Denied: Only Admins have permission to add or edit medicines.");
    return <Navigate to="/medicines" replace />;
  }

  return children;
}

export default ProtectedRoute;
