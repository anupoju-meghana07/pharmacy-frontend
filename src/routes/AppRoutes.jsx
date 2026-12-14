import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Home from "../pages/Home";
import Medicines from "../pages/Medicines";
import MedicineDetails from "../pages/MedicineDetails";
import AddMedicine from "../pages/AddMedicine";
import EditMedicine from "../pages/EditMedicine";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Favorites from "../pages/Favorites";
import MyOrders from "../pages/MyOrders";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import OrderSuccess from "../pages/OrderSuccess";
import AdminDashboard from "../pages/AdminDashboard";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  // A new key re-creates the Medicines page when /medicines?category=... changes
  const { search } = useLocation();

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/medicines" element={<Medicines key={search} />} />

      <Route path="/medicines/:id" element={<MedicineDetails />} />

      <Route path="/register" element={<Register />} />

      <Route path="/login" element={<Login />} />

      <Route path="/favorites" element={<Favorites />} />

      <Route path="/cart" element={<Cart />} />

      {/* Admin only (Exclusively Meghana) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly={true}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-medicine"
        element={
          <ProtectedRoute adminOnly={true}>
            <AddMedicine />
          </ProtectedRoute>
        }
      />

      <Route
        path="/edit-medicine/:id"
        element={
          <ProtectedRoute adminOnly={true}>
            <EditMedicine />
          </ProtectedRoute>
        }
      />

      {/* Logged-in users */}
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
            <MyOrders />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
