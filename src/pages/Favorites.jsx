import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  clearFavorites,
  removeFavorite
} from "../features/favoritesSlice";
import { addToCart } from "../features/cartSlice";
import { getUser } from "../services/auth";
import { formatINR } from "../utils/pricing";
import "../styles/catalog.css";

function Favorites() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const favorites = useSelector((state) => state.favorites.items);

  function handleMoveToCart(medicine) {
    dispatch(addToCart({ ...medicine, quantity: 1 }));
    dispatch(removeFavorite(medicine.id));
    toast.success(`"${medicine.name}" moved to your Cart 🛒`);
  }

  function handleBuyNow(medicine) {
    const checkoutPage = {
      pathname: "/checkout",
      state: {
        directItem: { ...medicine, quantity: 1 }
      }
    };

    if (!getUser()) {
      toast.warning("Please log in to order this medicine.");
      navigate("/login", { state: { from: checkoutPage } });
      return;
    }

    navigate(checkoutPage.pathname, { state: checkoutPage.state });
  }

  function handleRemove(medicine) {
    dispatch(removeFavorite(medicine.id));
    toast.info(`"${medicine.name}" removed from Favorites`);
  }

  if (favorites.length === 0) {
    return (
      <div className="empty-box">
        <div className="empty-icon">💖</div>
        <h1>Your Favorites</h1>
        <p>Tap the heart on any medicine to save it here for quick refills.</p>
        <Link to="/medicines" className="primary-link">
          Explore Medicines
        </Link>
      </div>
    );
  }

  return (
    <div className="catalog-page">
      <div className="catalog-hero">
        <div>
          <span className="subtag">Saved For Later</span>
          <h1>My Favorites ({favorites.length})</h1>
        </div>

        <button
          type="button"
          className="admin-cta danger"
          onClick={() => dispatch(clearFavorites())}
        >
          Clear All
        </button>
      </div>

      <div className="rooms-grid">
        {favorites.map((medicine) => (
          <div key={medicine.id} className="room-card">
            <div className="room-media">
              <Link to={`/medicines/${medicine.id}`}>
                <img
                  src={medicine.image}
                  alt={medicine.name}
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";
                  }}
                />
              </Link>

              <button
                type="button"
                className="heart-btn"
                onClick={() => handleRemove(medicine)}
                title="Remove from Favorites"
              >
                ✕
              </button>
            </div>

            <div className="room-body">
              <span className="room-hotel">{medicine.brand}</span>

              <h3 className="room-title">
                <Link to={`/medicines/${medicine.id}`}>{medicine.name}</Link>
              </h3>

              <p className="room-info">💊 {medicine.category} • {medicine.strength}</p>

              <div className="room-price-row">
                <span className="room-price">{formatINR(medicine.price)}</span>
                <span className="room-night">/ pack</span>
              </div>

              <div className="room-actions">
                <button
                  type="button"
                  className="btn-cart"
                  onClick={() => handleMoveToCart(medicine)}
                >
                  🛒 Move to Cart
                </button>

                <button
                  type="button"
                  className="btn-book"
                  onClick={() => handleBuyNow(medicine)}
                >
                  ⚡ Buy Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Favorites;
