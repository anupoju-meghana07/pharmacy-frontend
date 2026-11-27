import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Medicines from "../pages/Medicines";
import MedicineDetails from "../pages/MedicineDetails";
import AddMedicine from "../pages/AddMedicine";
import EditMedicine from "../pages/EditMedicine";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Logout from "../pages/Logout";
import Favorites from "../pages/Favorites";
import Wishlist from "../pages/Wishlist";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import OrderSuccess from "../pages/OrderSuccess";
import Orders from "../pages/Orders";
import AdminPanel from "../pages/AdminPanel";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/medicines" element={<Medicines />} />
      <Route path="/medicines/:id" element={<MedicineDetails />} />
      
      {/* ⭐ Favorites (Daily essentials & frequently refilled medicines) */}
      <Route path="/favorites" element={<Favorites />} />

      {/* ❤️ Wishlist (Saved for later / Planned medicine purchases) */}
      <Route path="/wishlist" element={<Wishlist />} />

      {/* 🛒 Active Shopping Cart */}
      <Route path="/cart" element={<Cart />} />

      {/* 💳 Checkout & Payment Gateway */}
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      {/* 📄 Order Success & Invoice */}
      <Route
        path="/order-success/:orderId"
        element={
          <ProtectedRoute>
            <OrderSuccess />
          </ProtectedRoute>
        }
      />

      {/* 📦 Order History */}
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />

      {/* ⚙️ Dedicated Admin Dashboard (Strictly Protected for Meghana) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly={true}>
            <AdminPanel />
          </ProtectedRoute>
        }
      />

      {/* Protected Admin-Only Medicine Management */}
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

      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/logout" element={<Logout />} />
    </Routes>
  );
}

export default AppRoutes;
