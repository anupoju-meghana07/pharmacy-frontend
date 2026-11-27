import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addFavorite, removeFavorite } from "../features/favoritesSlice";
import { addWishlist, removeWishlist } from "../features/wishlistSlice";
import { addToCart } from "../features/cartSlice";

function MedicineCard({ medicine, onDelete }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const favorites = useSelector((state) => state.favorites || []);
  const wishlist = useSelector((state) => state.wishlist || []);

  const isFavorite = favorites.some((item) => String(item.id) === String(medicine.id));
  const isWishlisted = wishlist.some((item) => String(item.id) === String(medicine.id));

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = localStorage.getItem("userRole") || (user && user.role) || "user";
  const isAdmin = userRole === "admin" || localStorage.getItem("isAdmin") === "true";

  function handleFavoriteToggle() {
    if (isFavorite) {
      dispatch(removeFavorite(medicine.id));
      toast.info(`"${medicine.name}" removed from Favorites`);
    } else {
      dispatch(addFavorite(medicine));
      toast.success(`"${medicine.name}" marked as Favorite! ⭐`);
    }
  }

  function handleWishlistToggle() {
    if (isWishlisted) {
      dispatch(removeWishlist(medicine.id));
      toast.info(`"${medicine.name}" removed from Wishlist`);
    } else {
      dispatch(addWishlist(medicine));
      toast.success(`"${medicine.name}" saved to your Wishlist! ❤️`);
    }
  }

  function handleAddToCart() {
    dispatch(addToCart({ ...medicine, quantity: 1 }));
    toast.success(`"${medicine.name}" added to your Cart! 🛒`);
  }

  function handleBuyNow() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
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
      {/* Media Box & Badges */}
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

        {medicine.category && (
          <span className="med-category-pill">{medicine.category}</span>
        )}

        {/* Top Action Icons: Star for Favorite, Heart for Wishlist */}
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

      {/* Card Body */}
      <div className="med-card-body">
        <span className="med-brand-subtag">{medicine.brand}</span>
        <h3 className="med-card-title">
          <Link to={`/medicines/${medicine.id}`}>{medicine.name}</Link>
        </h3>

        <div className="med-meta-line">
          <span className="med-rating">⭐ {medicine.rating || 4.5}</span>
          <span className="med-verified-tag">✓ Licensed Rx</span>
        </div>

        <div className="med-price-line">
          <span className="med-current-price">₹{medicine.price}</span>
          <span className="med-unit-label">per pack</span>
        </div>

        {/* Primary User Actions: Add to Cart & Buy Now */}
        <div className="med-action-buttons-row">
          <button
            type="button"
            className="med-add-cart-btn"
            onClick={handleAddToCart}
          >
            🛒 Add to Cart
          </button>

          <button
            type="button"
            className="med-buy-now-btn"
            onClick={handleBuyNow}
          >
            ⚡ Buy Now
          </button>
        </div>

        {/* Secondary Actions: View Details & Admin Controls */}
        <div className="med-secondary-actions">
          <Link to={`/medicines/${medicine.id}`} className="med-details-link">
            Details →
          </Link>

          {isAdmin && (
            <div className="med-admin-btn-group">
              <Link
                to={`/edit-medicine/${medicine.id}`}
                className="med-admin-edit-pill"
                title="Admin: Edit medicine"
              >
                ✏️ Edit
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
