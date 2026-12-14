import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addFavorite, removeFavorite, setFavorites } from "../features/favoritesSlice";
import { addWishlist, removeWishlist, setWishlist } from "../features/wishlistSlice";
import { addToCart, setCart } from "../features/cartSlice";
import { isAuthorizedAdmin } from "../services/authService";
import {
  hasBackendConnection,
  addFavoriteApi,
  removeFavoriteApi,
  addWishlistApi,
  removeWishlistApi,
  addToCartApi,
} from "../services/api";

function MedicineCard({ medicine, onDelete }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const favorites = useSelector((state) => state.favorites || []);
  const wishlist = useSelector((state) => state.wishlist || []);

  const isFavorite = favorites.some(
    (item) => String(item.medicineId || item.id) === String(medicine.id)
  );
  const isWishlisted = wishlist.some(
    (item) => String(item.medicineId || item.id) === String(medicine.id)
  );

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("pharma_access_token");
  const isLoggedIn = !!token && localStorage.getItem("isLoggedIn") === "true";
  const isAdmin = isLoggedIn && isAuthorizedAdmin(user?.email, user);
  const outOfStock = (medicine.stock ?? 0) <= 0;

  async function handleFavoriteToggle() {
    if (hasBackendConnection()) {
      try {
        const updated = isFavorite
          ? await removeFavoriteApi(medicine.id)
          : await addFavoriteApi(medicine);
        dispatch(setFavorites(updated));
        toast[isFavorite ? "info" : "success"](
          isFavorite
            ? `"${medicine.name}" removed from Favorites`
            : `"${medicine.name}" marked as Favorite! ⭐`
        );
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update favorites in db.json.");
        return;
      }
    }
    if (isFavorite) {
      dispatch(removeFavorite(medicine.id));
      toast.info(`"${medicine.name}" removed from Favorites`);
    } else {
      dispatch(addFavorite(medicine));
      toast.success(`"${medicine.name}" marked as Favorite! ⭐`);
    }
  }

  async function handleWishlistToggle() {
    if (hasBackendConnection()) {
      try {
        const updated = isWishlisted
          ? await removeWishlistApi(medicine.id)
          : await addWishlistApi(medicine);
        dispatch(setWishlist(updated));
        toast[isWishlisted ? "info" : "success"](
          isWishlisted
            ? `"${medicine.name}" removed from Wishlist`
            : `"${medicine.name}" saved to your Wishlist! ❤️`
        );
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update wishlist in db.json.");
        return;
      }
    }
    if (isWishlisted) {
      dispatch(removeWishlist(medicine.id));
      toast.info(`"${medicine.name}" removed from Wishlist`);
    } else {
      dispatch(addWishlist(medicine));
      toast.success(`"${medicine.name}" saved to your Wishlist! ❤️`);
    }
  }

  async function handleAddToCart() {
    if (outOfStock) {
      toast.warning(`"${medicine.name}" is currently out of stock.`);
      return;
    }
    if (hasBackendConnection()) {
      try {
        const updatedCart = await addToCartApi(medicine, 1);
        dispatch(setCart(updatedCart));
        toast.success(`"${medicine.name}" added to your Cart! 🛒`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to add item to db.json cart.");
        return;
      }
    }
    dispatch(addToCart({ ...medicine, quantity: 1 }));
    toast.success(`"${medicine.name}" added to your Cart! 🛒`);
  }

  function handleBuyNow() {
    if (outOfStock) {
      toast.warning(`"${medicine.name}" is currently out of stock.`);
      return;
    }
    if (!isLoggedIn) {
      toast.warning("Please log in to proceed to checkout.");
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout", {
      state: { directItem: { ...medicine, quantity: 1 } }
    });
  }

  return (
    <div className="med-card-enhanced">
      <div className="med-media-container">
        <Link to={`/medicines/${medicine.id}`}>
          <img
            src={medicine.image}
            alt={medicine.name}
            className="med-product-image"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500";
            }}
          />
        </Link>

        {medicine.category && <span className="med-category-pill">{medicine.category}</span>}

        <div className="med-quick-icons">
          <button
            type="button"
            className={`med-icon-btn star-btn ${isFavorite ? "active" : ""}`}
            onClick={handleFavoriteToggle}
            title={isFavorite ? "Remove from Favorites" : "Mark as Favorite"}
          >
            {isFavorite ? "⭐" : "☆"}
          </button>

          <button
            type="button"
            className={`med-icon-btn heart-btn ${isWishlisted ? "active" : ""}`}
            onClick={handleWishlistToggle}
            title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
          >
            {isWishlisted ? "❤️" : "🤍"}
          </button>
        </div>
      </div>

      <div className="med-card-body">
        <span className="med-brand-subtag">{medicine.brand}</span>
        <h3 className="med-card-title">
          <Link to={`/medicines/${medicine.id}`}>{medicine.name}</Link>
        </h3>

        <div className="med-meta-line">
          <span className="med-rating">⭐ {medicine.rating || 4.5}</span>
          <span className="med-verified-tag">
            {outOfStock ? "⚠️ Out of Stock" : `✓ ${medicine.stock} in stock`}
          </span>
        </div>

        <div className="med-price-line">
          <span className="med-current-price">₹{medicine.price}</span>
          <span className="med-unit-label">per pack</span>
        </div>

        <div className="med-action-buttons-row">
          <button
            type="button"
            className="med-add-cart-btn"
            onClick={handleAddToCart}
            disabled={outOfStock}
            style={outOfStock ? { opacity: 0.5, cursor: "not-allowed" } : {}}
          >
            🛒 Add to Cart
          </button>

          <button
            type="button"
            className="med-buy-now-btn"
            onClick={handleBuyNow}
            disabled={outOfStock}
            style={outOfStock ? { opacity: 0.5, cursor: "not-allowed" } : {}}
          >
            ⚡ Buy Now
          </button>
        </div>

        <div className="med-secondary-actions">
          <Link to={`/medicines/${medicine.id}`} className="med-details-link">
            Details →
          </Link>

          {isAdmin && (
            <div className="med-admin-btn-group">
              <Link to="/admin/medicines" className="med-admin-edit-pill" title="Admin: Manage medicine">
                ⚙️ Edit
              </Link>
              {onDelete && (
                <button
                  type="button"
                  className="med-admin-delete-pill"
                  onClick={() => onDelete(medicine.id)}
                  title="Admin: Delete medicine"
                >
                  🗑️ Del
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MedicineCard;
