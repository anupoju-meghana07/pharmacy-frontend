import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { isAuthorizedAdmin } from "../services/authService";

function ProtectedRoute({ children, adminOnly = false }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = localStorage.getItem("userRole") || (user && user.role) || "user";
  const isLoggedIn = !!user || localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    toast.warning("Please log in to access this page.");
    return <Navigate to="/login" replace />;
  }

  const isAdmin = (userRole === "admin" || localStorage.getItem("isAdmin") === "true") && isAuthorizedAdmin(user?.email);

  if (adminOnly && !isAdmin) {
    toast.error("Access Denied: Admin privileges are exclusively reserved for Meghana.");
    return <Navigate to="/medicines" replace />;
  }

  return children;
}

export default ProtectedRoute;
