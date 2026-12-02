import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { ToastProvider } from "./context/ToastContext";
import { verifyActiveSession } from "./services/authService";
import { getFavoritesApi, getWishlistApi } from "./services/api";
import { setFavorites } from "./features/favoritesSlice";
import { setWishlist } from "./features/wishlistSlice";

function App() {
  const location = useLocation();
  const dispatch = useDispatch();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    async function initSession() {
      const user = await verifyActiveSession();
      if (user) {
        try {
          const [favs, wish] = await Promise.all([getFavoritesApi(), getWishlistApi()]);
          dispatch(setFavorites(favs || []));
          dispatch(setWishlist(wish || []));
        } catch {
          // ignore
        }
      }
    }
    initSession();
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
