import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logoutUser } from "../services/authService";
import { setFavorites } from "../features/favoritesSlice";
import { setWishlist } from "../features/wishlistSlice";
import { clearCart } from "../features/cartSlice";

function Logout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    async function performLogout() {
      await logoutUser();
      dispatch(setFavorites([]));
      dispatch(setWishlist([]));
      dispatch(clearCart());
      navigate("/login");
    }
    performLogout();
  }, [navigate, dispatch]);

  return null;
}

export default Logout;
