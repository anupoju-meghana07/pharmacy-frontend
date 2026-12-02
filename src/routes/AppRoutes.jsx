import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home";
import Medicines from "../pages/Medicines";
import MedicineDetails from "../pages/MedicineDetails";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Logout from "../pages/Logout";
import Favorites from "../pages/Favorites";
import Wishlist from "../pages/Wishlist";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import OrderSuccess from "../pages/OrderSuccess";
import Orders from "../pages/Orders";
import ProtectedRoute from "./ProtectedRoute";

// Enterprise Admin Panel Layout & Pages (Strictly Exclusive to Meghana)
import AdminLayout from "../components/admin/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminSalesPage from "../pages/admin/AdminSalesPage";
import AdminMedicinesPage from "../pages/admin/AdminMedicinesPage";
import AdminBatchesPage from "../pages/admin/AdminBatchesPage";
import AdminPurchasesPage from "../pages/admin/AdminPurchasesPage";
import AdminSuppliersPage from "../pages/admin/AdminSuppliersPage";
import AdminExpiryAlertsPage from "../pages/admin/AdminExpiryAlertsPage";
import AdminLowStockAlertsPage from "../pages/admin/AdminLowStockAlertsPage";
import AdminReportsPage from "../pages/admin/AdminReportsPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";

function AppRoutes() {
  return (
    <Routes>
      {/* Customer Storefront Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/medicines" element={<Medicines />} />
      <Route path="/medicines/:id" element={<MedicineDetails />} />
      <Route path="/favorites" element={<Favorites />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/cart" element={<Cart />} />

      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/order-success/:orderId"
        element={
          <ProtectedRoute>
            <OrderSuccess />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />

      {/* Auth Routes */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/logout" element={<Logout />} />

      {/* Enterprise Admin Panel (Strictly Exclusive to Meghana: anupojumeghana07@gmail.com) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly={true}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="sales" element={<AdminSalesPage />} />
        <Route path="medicines" element={<AdminMedicinesPage />} />
        <Route path="batches" element={<AdminBatchesPage />} />
        <Route path="purchases" element={<AdminPurchasesPage />} />
        <Route path="suppliers" element={<AdminSuppliersPage />} />
        <Route path="alerts/expiry" element={<AdminExpiryAlertsPage />} />
        <Route path="alerts/low-stock" element={<AdminLowStockAlertsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
      </Route>

      {/* Legacy route redirects for authorized Admin */}
      <Route path="/add-medicine" element={<Navigate to="/admin/medicines" replace />} />
      <Route path="/edit-medicine/:id" element={<Navigate to="/admin/medicines" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
