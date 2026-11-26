import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Medicines from "../pages/Medicines";
import MedicineDetails from "../pages/MedicineDetails";
import AddMedicine from "../pages/AddMedicine";
import EditMedicine from "../pages/EditMedicine";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Logout from "../pages/Logout";
import Wishlist from "../pages/Wishlist";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/medicines" element={<Medicines />} />
      <Route path="/medicines/:id" element={<MedicineDetails />} />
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
      <Route path="/favorites" element={<Wishlist />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/logout" element={<Logout />} />
    </Routes>
  );
}

export default AppRoutes;
