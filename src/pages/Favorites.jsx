import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { removeFavorite, setFavorites } from "../features/favoritesSlice";
import { addToCart, setCart } from "../features/cartSlice";
import {
  hasBackendConnection,
  getFavoritesApi,
  removeFavoriteApi,
  addToCartApi,
} from "../services/api";

function Favorites() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const favorites = useSelector((state) => state.favorites || []);
  const token = localStorage.getItem("pharma_access_token");
  const isLoggedIn = !!token && localStorage.getItem("isLoggedIn") === "true";

  useEffect(() => {
    if (hasBackendConnection()) {
      getFavoritesApi()
        .then((res) => {
          if (Array.isArray(res)) dispatch(setFavorites(res));
        })
        .catch(() => {});
    }
  }, [dispatch, isLoggedIn]);

  const handleAddToCart = async (medicine) => {
    if ((medicine.stock ?? 0) <= 0) {
      toast.warning(`"${medicine.name}" is out of stock.`);
      return;
    }
    const normalizedMed = { ...medicine, id: medicine.medicineId || medicine.id };
    if (hasBackendConnection()) {
      try {
        const updatedCart = await addToCartApi(normalizedMed, 1);
        dispatch(setCart(updatedCart));
        toast.success(`"${medicine.name}" added to your Cart! 🛒`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update cart in db.json.");
        return;
      }
    }
    dispatch(addToCart({ ...normalizedMed, quantity: 1 }));
    toast.success(`"${medicine.name}" added to your Cart! 🛒`);
  };

  const handleBuyNow = (medicine) => {
    if ((medicine.stock ?? 0) <= 0) {
      toast.warning(`"${medicine.name}" is out of stock.`);
      return;
    }
    if (!isLoggedIn) {
      toast.warning("Please log in to proceed to checkout.");
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout", {
      state: { directItem: { ...medicine, id: medicine.medicineId || medicine.id, quantity: 1 } }
    });
  };

  const handleRemove = async (medicine) => {
    const medId = medicine.medicineId || medicine.id;
    if (hasBackendConnection()) {
      try {
        const updated = await removeFavoriteApi(medId);
        dispatch(setFavorites(updated));
        toast.info(`"${medicine.name}" removed from Favorites`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to remove favorite from db.json.");
        return;
      }
    }
    dispatch(removeFavorite(medId));
    toast.info(`"${medicine.name}" removed from Favorites`);
  };

  return (
    <div className="favorites-page-container">
      <div className="favorites-header-bar">
        <div>
          <span className="page-subtag">Starred & Daily Essentials</span>
          <h1>⭐ My Favorite Medicines ({favorites.length})</h1>
          <p className="page-desc">
            Quick-access list for your repeat prescriptions, chronic care medications, and trusted healthcare supplies.
          </p>
        </div>

        {favorites.length > 0 && (
          <Link to="/medicines" className="continue-browse-pill">
            ← Browse All Medicines
          </Link>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">⭐</div>
          <h2>No Favorite Medicines Saved Yet</h2>
          <p>
            Star medicines that you or your family take regularly to easily reorder them anytime without searching.
          </p>
          <Link to="/medicines" className="primary-action-btn">
            Browse Medicines Catalog
          </Link>
        </div>
      ) : (
        <div className="favorites-cards-grid">
          {favorites.map((medicine) => {
            const medId = medicine.medicineId || medicine.id;
            return (
              <div key={medicine.id} className="fav-med-card">
                <div className="fav-media-box">
                  <Link to={`/medicines/${medId}`}>
                    <img
                      src={medicine.image}
                      alt={medicine.name}
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400";
                      }}
                    />
                  </Link>
                  <button
                    type="button"
                    className="fav-remove-badge"
                    onClick={() => handleRemove(medicine)}
                    title="Remove from favorites"
                  >
                    ✕
                  </button>
                </div>

                <div className="fav-body">
                  <span className="fav-category-pill">{medicine.category || "Pharmacy"}</span>
                  <h3 className="fav-med-title">
                    <Link to={`/medicines/${medId}`}>{medicine.name}</Link>
                  </h3>
                  <p className="fav-brand-text">By {medicine.brand}</p>
                  <p className="fav-rating-text">⭐ {medicine.rating || 4.5} rating</p>

                  <div className="fav-price-row">
                    <span className="fav-price">₹{medicine.price}</span>
                    <span className="fav-rx-status">✓ Clinical Verified</span>
                  </div>

                  <div className="fav-actions-row">
                    <button
                      type="button"
                      className="fav-add-cart-btn"
                      onClick={() => handleAddToCart(medicine)}
                    >
                      🛒 Cart
                    </button>
                    <button
                      type="button"
                      className="fav-buy-now-btn"
                      onClick={() => handleBuyNow(medicine)}
                    >
                      ⚡ Buy Now
                    </button>
                    <Link to={`/medicines/${medId}`} className="fav-details-btn">
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Favorites;
