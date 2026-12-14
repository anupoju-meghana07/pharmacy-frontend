import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  addFavorite,
  removeFavorite
} from "../features/favoritesSlice";
import { addToCart } from "../features/cartSlice";
import { getUser, isAdmin } from "../services/auth";
import {
  formatINR,
  getDiscountPercent,
  getOriginalPrice
} from "../utils/pricing";
import "../styles/catalog.css";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";

function MedicineCard({ medicine, onDelete }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Edit / Delete are shown only to admins, and only on pages
  // that pass an onDelete function (Medicines page)
  const canManage = isAdmin() && onDelete;

  const isFavorite = useSelector((state) =>
    state.favorites.items.some((item) => String(item.id) === String(medicine.id))
  );

  const inCart = useSelector((state) =>
    state.cart.items.some((item) => String(item.id) === String(medicine.id))
  );

  const originalPrice = getOriginalPrice(medicine);
  const discount = getDiscountPercent(medicine);
  const isAvailable = medicine.available !== false && Number(medicine.stock ?? 0) > 0;

  function toggleFavorite() {
    if (isFavorite) {
      dispatch(removeFavorite(medicine.id));
      toast.info(`"${medicine.name}" removed from Favorites`);
    } else {
      dispatch(addFavorite(medicine));
      toast.success(`"${medicine.name}" added to Favorites ❤️`);
    }
  }

  function handleAddToCart() {
    if (inCart) {
      toast.info("This medicine is already in your cart.");
      return;
    }

    dispatch(addToCart({ ...medicine, quantity: 1 }));
    toast.success(`"${medicine.name}" added to Cart 🛒`);
  }

  function handleBuyNow() {
    const checkoutPage = {
      pathname: "/checkout",
      state: { directItem: { ...medicine, quantity: 1 } }
    };

    if (!getUser()) {
      toast.warning("Please log in to order this medicine.");
      navigate("/login", { state: { from: checkoutPage } });
      return;
    }

    navigate(checkoutPage.pathname, { state: checkoutPage.state });
  }

  return (
    <div className="room-card">
      <div className="room-media">
        <Link to={`/medicines/${medicine.id}`}>
          <img
            src={medicine.image}
            alt={medicine.name}
            loading="lazy"
            onError={(e) => {
              e.target.src = FALLBACK_IMG;
            }}
          />
        </Link>

        {medicine.badge && (
          <span className="room-badge">{medicine.badge}</span>
        )}

        {discount > 0 && (
          <span className="room-discount">-{discount}%</span>
        )}

        <button
          type="button"
          className="heart-btn"
          onClick={toggleFavorite}
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="room-body">
        <div className="room-meta-top">
          <span className="room-hotel">{medicine.brand}</span>
          <span className="room-rating">
            ⭐ {medicine.rating || 4.5} ({medicine.reviewsCount || 64})
          </span>
        </div>

        <h3 className="room-title">
          <Link to={`/medicines/${medicine.id}`}>{medicine.name}</Link>
        </h3>

        <p className="room-info">
          💊 {medicine.category} • {medicine.strength || medicine.dosageForm} • {medicine.stock} in stock
        </p>

        <div className="room-price-row">
          <span className="room-price">{formatINR(medicine.price)}</span>
          {originalPrice > medicine.price && (
            <span className="room-old-price">{formatINR(originalPrice)}</span>
          )}
          <span className="room-night">/ pack</span>
        </div>

        {isAvailable ? (
          <div className="room-actions">
            <button
              type="button"
              className="btn-cart"
              onClick={handleAddToCart}
            >
              {inCart ? "✓ In Cart" : "🛒 Add to Cart"}
            </button>

            <button
              type="button"
              className="btn-book"
              onClick={handleBuyNow}
            >
              ⚡ Buy Now
            </button>
          </div>
        ) : (
          <p className="room-sold-out">Currently out of stock</p>
        )}

        <div className="room-secondary">
          <Link to={`/medicines/${medicine.id}`}>View Details</Link>

          {canManage && (
            <>
              <Link to={`/edit-medicine/${medicine.id}`} className="edit-link">
                ✏️ Edit
              </Link>

              <button
                type="button"
                className="delete-link"
                onClick={() => onDelete(medicine.id)}
              >
                🗑️ Delete
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MedicineCard;
