import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { ToastProvider } from "./context/ToastContext";
import { verifyActiveSession } from "./services/authService";
import { hasBackendConnection, getFavoritesApi, getWishlistApi, getCartApi } from "./services/api";
import { setFavorites } from "./features/favoritesSlice";
import { setWishlist } from "./features/wishlistSlice";
import { setCart } from "./features/cartSlice";

function App() {
  const location = useLocation();
  const dispatch = useDispatch();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    async function syncDbCollections() {
      if (!hasBackendConnection()) return;
      try {
        const [favs, wish, cartItems] = await Promise.all([
          getFavoritesApi(),
          getWishlistApi(),
          getCartApi(),
        ]);
        if (Array.isArray(favs)) dispatch(setFavorites(favs));
        if (Array.isArray(wish)) dispatch(setWishlist(wish));
        if (Array.isArray(cartItems)) dispatch(setCart(cartItems));
      } catch {
        // Ignore if db.json server is offline during startup
      }
    }

    async function initSession() {
      await verifyActiveSession();
      await syncDbCollections();
    }

    initSession();
    window.addEventListener("authChange", syncDbCollections);
    return () => window.removeEventListener("authChange", syncDbCollections);
  }, [dispatch]);

  return (
    <ToastProvider>
      {isAdminRoute ? (
        <AppRoutes />
      ) : (
        <div className="app-wrapper">
          <Navbar />
          <main className="main-content-area">
            <AppRoutes />
          </main>
        </div>
      )}

      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </ToastProvider>
  );
}

export default App;
