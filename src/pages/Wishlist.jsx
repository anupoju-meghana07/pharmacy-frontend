import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { removeWishlist, setWishlist } from "../features/wishlistSlice";
import { addToCart, setCart } from "../features/cartSlice";
import {
  hasBackendConnection,
  getWishlistApi,
  removeWishlistApi,
  addToCartApi,
} from "../services/api";

function Wishlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const wishlist = useSelector((state) => state.wishlist || []);
  const token = localStorage.getItem("pharma_access_token");
  const isLoggedIn = !!token && localStorage.getItem("isLoggedIn") === "true";

  useEffect(() => {
    if (hasBackendConnection()) {
      getWishlistApi()
        .then((res) => {
          if (Array.isArray(res)) dispatch(setWishlist(res));
        })
        .catch(() => {});
    }
  }, [dispatch, isLoggedIn]);

  const handleMoveToCart = async (medicine) => {
    if ((medicine.stock ?? 0) <= 0) {
      toast.warning(`"${medicine.name}" is currently out of stock.`);
      return;
    }
    const medId = medicine.medicineId || medicine.id;
    const normalizedMed = { ...medicine, id: medId };

    if (hasBackendConnection()) {
      try {
        const updatedCart = await addToCartApi(normalizedMed, 1);
        dispatch(setCart(updatedCart));
        const updatedWishlist = await removeWishlistApi(medId);
        dispatch(setWishlist(updatedWishlist));
        toast.success(`Moved "${medicine.name}" to your Cart! 🛒`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update cart/wishlist in db.json.");
        return;
      }
    }

    dispatch(addToCart({ ...normalizedMed, quantity: 1 }));
    dispatch(removeWishlist(medId));
    toast.success(`Moved "${medicine.name}" to your Cart! 🛒`);
  };

  const handleBuyNow = (medicine) => {
    if ((medicine.stock ?? 0) <= 0) {
      toast.warning(`"${medicine.name}" is currently out of stock.`);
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
        const updated = await removeWishlistApi(medId);
        dispatch(setWishlist(updated));
        toast.info(`"${medicine.name}" removed from Wishlist`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to remove wishlist item from db.json.");
        return;
      }
    }
    dispatch(removeWishlist(medId));
    toast.info(`"${medicine.name}" removed from Wishlist`);
  };

  return (
    <div className="wishlist-page-container">
      <div className="wishlist-header-bar">
        <div>
          <span className="page-subtag">Saved For Later</span>
          <h1>❤️ My Wishlist ({wishlist.length})</h1>
          <p className="page-desc">
            Medications, healthcare vitamins, and wellness products you plan to buy in future orders.
          </p>
        </div>

        {wishlist.length > 0 && (
          <Link to="/medicines" className="continue-browse-pill">
            ← Continue Browsing
          </Link>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">💖</div>
          <h2>Your Wishlist is Empty</h2>
          <p>
            Explore our medicine catalog and click the heart icon on any medicine to save it to your wishlist for later.
          </p>
          <Link to="/medicines" className="primary-action-btn">
            Explore Pharmacy Catalog
          </Link>
        </div>
      ) : (
        <div className="wishlist-items-grid">
          {wishlist.map((medicine) => {
            const medId = medicine.medicineId || medicine.id;
            const originalPrice = medicine.originalPrice || Math.round((medicine.price || 100) * 1.25);

            return (
              <div key={medicine.id} className="wishlist-card-enhanced">
                <div className="wishlist-media-box">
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
                    className="wishlist-remove-pill"
                    onClick={() => handleRemove(medicine)}
                    title="Remove from wishlist"
                  >
                    ✕
                  </button>
                </div>

                <div className="wishlist-card-body">
                  <span className="card-brand-tag">{medicine.brand}</span>
                  <h3 className="wishlist-card-title">
                    <Link to={`/medicines/${medId}`}>{medicine.name}</Link>
                  </h3>
                  <p className="wishlist-category-text">{medicine.category}</p>

                  <div className="card-pricing-row">
                    <span className="current-price">₹{medicine.price}</span>
                    {originalPrice > medicine.price && (
                      <span className="strike-price">₹{originalPrice}</span>
                    )}
                  </div>

                  <div className="wishlist-action-btns">
                    <button
                      type="button"
                      className="wishlist-move-cart-btn"
                      onClick={() => handleMoveToCart(medicine)}
                    >
                      🛒 Move to Cart
                    </button>

                    <button
                      type="button"
                      className="wishlist-buy-btn"
                      onClick={() => handleBuyNow(medicine)}
                    >
                      ⚡ Buy Now
                    </button>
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

export default Wishlist;
