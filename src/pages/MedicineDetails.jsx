import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import api from "../services/api";
import { getUser } from "../services/auth";
import useAutoRefresh from "../hooks/useAutoRefresh";
import MedicineCard from "../components/MedicineCard";
import {
  addFavorite,
  removeFavorite
} from "../features/favoritesSlice";
import { addToCart } from "../features/cartSlice";
import { formatDate } from "../utils/dates";
import {
  formatINR,
  getDiscountPercent,
  getOriginalPrice
} from "../utils/pricing";
import "../styles/details.css";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";

function MedicineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [medicine, setMedicine] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeTab, setActiveTab] = useState("clinical");
  const [quantity, setQuantity] = useState(1);

  const isFavorite = useSelector((state) =>
    state.favorites.items.some((item) => String(item.id) === String(id))
  );

  const inCart = useSelector((state) =>
    state.cart.items.some((item) => String(item.id) === String(id))
  );

  const getMedicine = useCallback(async (isInitial = false) => {
    try {
      const response = await api.get(`/medicines/${id}`);
      setMedicine(response.data);

      const all = await api.get("/medicines");
      setRelated(
        all.data
          .filter(
            (item) =>
              String(item.id) !== String(response.data.id) &&
              (item.category === response.data.category ||
                item.brand === response.data.brand)
          )
          .slice(0, 3)
      );
    } catch (error) {
      console.log(error);
      if (isInitial) {
        toast.error("Medicine not found.");
        navigate("/medicines");
      }
    }
  }, [id, navigate]);

  useAutoRefresh(getMedicine, 15000);

  if (!medicine) {
    return <h2 className="page-loading">Loading...</h2>;
  }

  const originalPrice = getOriginalPrice(medicine);
  const discount = getDiscountPercent(medicine);
  const isAvailable = medicine.available !== false && Number(medicine.stock ?? 0) > 0;

  function buildOrderItem() {
    return { ...medicine, quantity };
  }

  function handleAddToCart() {
    if (inCart) {
      toast.info("This medicine is already in your cart.");
      return;
    }

    dispatch(addToCart(buildOrderItem()));
    toast.success(`"${medicine.name}" added to Cart 🛒`);
  }

  function handleBuyNow() {
    const item = buildOrderItem();
    const user = getUser();

    const checkoutPage = {
      pathname: "/checkout",
      state: { directItem: item }
    };

    if (!user) {
      toast.warning("Please log in to order this medicine.");
      navigate("/login", { state: { from: checkoutPage } });
      return;
    }

    navigate(checkoutPage.pathname, { state: checkoutPage.state });
  }

  function handleFavorite() {
    if (isFavorite) {
      dispatch(removeFavorite(medicine.id));
      toast.info("Removed from Favorites");
    } else {
      dispatch(addFavorite(medicine));
      toast.success("Added to Favorites ❤️");
    }
  }

  return (
    <div className="details-page">
      <div className="breadcrumbs">
        <Link to="/">Home</Link> / <Link to="/medicines">Medicines</Link> /{" "}
        <span>{medicine.name}</span>
      </div>

      <div className="details-card">
        <div className="details-image">
          <img
            src={medicine.image}
            alt={medicine.name}
            onError={(e) => {
              e.target.src = FALLBACK_IMG;
            }}
          />

          {medicine.badge && <span className="room-badge">{medicine.badge}</span>}
          {discount > 0 && (
            <span className="room-discount">-{discount}% OFF</span>
          )}
        </div>

        <div className="details-content">
          <div className="details-top">
            <span className="details-hotel">{medicine.brand}</span>
            <span className="details-rating">
              ⭐ {medicine.rating || 4.5} ({medicine.reviewsCount || 64} reviews)
            </span>
          </div>

          <h1>{medicine.name}</h1>

          <p className="details-location">
            💊 {medicine.category} • {medicine.dosageForm} • {medicine.strength}
          </p>

          <div className="details-price">
            <span className="final">{formatINR(medicine.price)}</span>
            {originalPrice > medicine.price && (
              <span className="old">{formatINR(originalPrice)}</span>
            )}
            <span className="per-night">/ pack</span>
            <small>+ 5% GST at checkout</small>
          </div>

          <p className={isAvailable ? "status-ok" : "status-no"}>
            {isAvailable
              ? `● In stock (${medicine.stock} units available)`
              : "● Currently out of stock"}
          </p>

          <p className="details-desc">{medicine.description}</p>

          {isAvailable && (
            <>
              <div className="stay-picker">
                <div>
                  <label>Manufacturer</label>
                  <p style={{ margin: 0, fontWeight: "bold", color: "#0f172a" }}>
                    {medicine.manufacturer || medicine.brand}
                  </p>
                </div>

                <div>
                  <label>Expiry Date</label>
                  <p style={{ margin: 0, fontWeight: "bold", color: "#0f172a" }}>
                    {formatDate(medicine.expiryDate) || "Dec 2027"}
                  </p>
                </div>

                <div>
                  <label>Quantity</label>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      -
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity(Math.min(medicine.stock || 20, quantity + 1))
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <p className="stay-summary">
                Selected packs: <strong>{quantity}</strong> • Subtotal:{" "}
                <strong>{formatINR(medicine.price * quantity)}</strong>
              </p>
            </>
          )}

          <div className="details-actions">
            {isAvailable && (
              <>
                <button className="cta-cart" onClick={handleAddToCart}>
                  {inCart ? "✓ In Cart" : "🛒 Add to Cart"}
                </button>

                <button className="cta-book" onClick={handleBuyNow}>
                  ⚡ Buy Now
                </button>
              </>
            )}

            <button className="cta-fav" onClick={handleFavorite}>
              {isFavorite ? "❤️ Saved" : "🤍 Save"}
            </button>
          </div>

          <div className="details-tabs">
            <div className="tabs-header">
              <button
                className={activeTab === "clinical" ? "active" : ""}
                onClick={() => setActiveTab("clinical")}
              >
                Clinical Info
              </button>
              <button
                className={activeTab === "usage" ? "active" : ""}
                onClick={() => setActiveTab("usage")}
              >
                Usage &amp; Safety
              </button>
              <button
                className={activeTab === "delivery" ? "active" : ""}
                onClick={() => setActiveTab("delivery")}
              >
                Delivery &amp; Returns
              </button>
            </div>

            <div className="tabs-body">
              {activeTab === "clinical" && (
                <ul>
                  {(medicine.features && medicine.features.length > 0
                    ? medicine.features
                    : ["Verified clinical pharmacy formulation"]
                  ).map((item, index) => (
                    <li key={index}>✔ {item}</li>
                  ))}
                </ul>
              )}

              {activeTab === "usage" && (
                <ul>
                  <li>Store in a cool, dry place away from direct sunlight</li>
                  <li>Keep out of reach of children</li>
                  <li>Consult your physician if symptoms persist</li>
                  <li>Check expiry date printed on blister pack before use</li>
                </ul>
              )}

              {activeTab === "delivery" && (
                <ul>
                  <li>Free Express Delivery on orders above ₹499</li>
                  <li>Cancel any time before dispatch from My Orders</li>
                  <li>Refunds for online payments arrive within 5-7 working days</li>
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="related-section">
          <h2>You May Also Like</h2>

          <div className="rooms-grid">
            {related.map((item) => (
              <MedicineCard key={item.id} medicine={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default MedicineDetails;
