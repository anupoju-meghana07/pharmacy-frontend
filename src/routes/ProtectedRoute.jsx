import { Navigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { isAuthorizedAdmin } from "../services/authService";

function ProtectedRoute({ children, adminOnly = false }) {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("pharma_access_token");
  const isLoggedIn = !!user && !!token && localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    toast.warning("Please log in to access this page.");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isAdmin =
    (user?.role === "admin" || localStorage.getItem("isAdmin") === "true") &&
    isAuthorizedAdmin(user?.email, user);

  if (adminOnly && !isAdmin) {
    toast.error("Access Denied: Admin Panel privileges are exclusively restricted to Meghana.");
    return <Navigate to="/medicines" replace />;
  }

  return children;
}

export default ProtectedRoute;
