import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { removeFromCart, updateQuantity, clearCart, setCart } from "../features/cartSlice";
import {
  hasBackendConnection,
  getCartApi,
  updateCartQtyApi,
  removeFromCartApi,
  clearCartApi,
} from "../services/api";

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector((state) => state.cart || []);

  useEffect(() => {
    if (hasBackendConnection()) {
      getCartApi()
        .then((items) => {
          if (Array.isArray(items)) dispatch(setCart(items));
        })
        .catch(() => {});
    }
  }, [dispatch]);

  const handleQtyChange = async (medId, nextQty) => {
    if (hasBackendConnection()) {
      try {
        const updated = await updateCartQtyApi(medId, nextQty);
        dispatch(setCart(updated));
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update quantity in db.json.");
        return;
      }
    }
    dispatch(updateQuantity({ id: medId, quantity: nextQty }));
  };

  const handleRemoveItem = async (item) => {
    const medId = item.medicineId || item.id;
    if (hasBackendConnection()) {
      try {
        const updated = await removeFromCartApi(medId);
        dispatch(setCart(updated));
        toast.info(`Removed "${item.name}" from cart`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to remove item from db.json.");
        return;
      }
    }
    dispatch(removeFromCart(medId));
    toast.info(`Removed "${item.name}" from cart`);
  };

  const handleClearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your cart?")) return;
    if (hasBackendConnection()) {
      try {
        await clearCartApi();
        dispatch(clearCart());
        toast.info("Cart has been cleared.");
        return;
      } catch (err) {
        toast.error(err.message || "Failed to clear cart in db.json.");
        return;
      }
    }
    dispatch(clearCart());
    toast.info("Cart has been cleared.");
  };

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const subtotal = cart.reduce(
    (total, item) => total + (item.price || 0) * (item.quantity || 1),
    0
  );

  const discountAmount = appliedDiscount > 0 ? Math.round((subtotal * appliedDiscount) / 100) : 0;
  const discountedSubtotal = subtotal - discountAmount;
  const shipping = discountedSubtotal > 499 || cart.length === 0 ? 0 : 49;
  const grandTotal = discountedSubtotal + shipping;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();

    if (code === "PHARMA20") {
      setAppliedDiscount(20);
      setAppliedCoupon("PHARMA20");
      setCouponSuccess("Coupon 'PHARMA20' applied! You saved 20% on medicines. 🎉");
      setCouponError("");
      toast.success("Coupon 'PHARMA20' applied! Flat 20% discount added. 🎉");
    } else {
      setCouponError("Invalid coupon code. Try using PHARMA20.");
      setCouponSuccess("");
      setAppliedDiscount(0);
      setAppliedCoupon("");
      toast.error("Invalid coupon code. Try PHARMA20!");
    }
  };

  const handleCheckout = () => {
    const isLoggedIn = !!localStorage.getItem("pharma_access_token") && localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      toast.warning("Please log in to proceed to pharmacy checkout.");
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout", { state: { couponCode: appliedCoupon || undefined } });
  };

  return (
    <div className="cart-page-container">
      <div className="cart-page-header">
        <span className="page-subtag">Your Healthcare Basket</span>
        <h1>🛒 Shopping Cart ({cart.length})</h1>
      </div>

      {cart.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">🛒</div>
          <h2>Your Healthcare Cart is Empty</h2>
          <p>You haven't added any medicines or health supplies to your cart yet.</p>
          <Link to="/medicines" className="primary-action-btn">
            Browse Medicines Catalog
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-section">
            <div className="cart-header-actions">
              <span>{cart.length} {cart.length === 1 ? "Medicine" : "Medicines"} in your order</span>
              <button
                type="button"
                className="clear-cart-link"
                onClick={handleClearCart}
              >
                Clear Cart
              </button>
            </div>

            <div className="cart-list">
              {cart.map((item) => {
                const medId = item.medicineId || item.id;
                const qty = item.quantity || 1;
                const itemTotal = (item.price || 0) * qty;

                return (
                  <div key={item.id} className="cart-item-card">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-item-image"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200";
                      }}
                    />

                    <div className="cart-item-details">
                      <h3>
                        <Link to={`/medicines/${medId}`}>{item.name}</Link>
                      </h3>
                      <p className="cart-item-meta">
                        <span><strong>Brand:</strong> {item.brand}</span>
                        <span> • <strong>Category:</strong> {item.category}</span>
                      </p>
                      <p className="cart-item-unit-price">₹{item.price} per unit</p>

                      <div className="cart-qty-wrapper">
                        <label>Quantity (Packs):</label>
                        <div className="qty-controls">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => handleQtyChange(medId, qty - 1)}
                          >
                            -
                          </button>
                          <span className="qty-count">{qty}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => handleQtyChange(medId, qty + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="cart-item-actions">
                      <div className="cart-item-total">₹{itemTotal.toLocaleString("en-IN")}</div>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => handleRemoveItem(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-coupon-box">
              <h4>Healthcare Prescription Voucher</h4>
              <p className="coupon-hint-text">
                Use code <strong>PHARMA20</strong> for a flat 20% discount on all medicines!
              </p>
              <form onSubmit={handleApplyCoupon} className="coupon-form-row">
                <input
                  type="text"
                  placeholder="Enter Promo Code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button type="submit" className="apply-coupon-btn">
                  Apply Voucher
                </button>
              </form>
              {couponSuccess && <p className="coupon-msg success">{couponSuccess}</p>}
              {couponError && <p className="coupon-msg error">{couponError}</p>}
            </div>
          </div>

          <div className="cart-summary-section">
            <div className="summary-card">
              <h2>Prescription Summary</h2>

              <div className="summary-row">
                <span>Medicines Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              {appliedDiscount > 0 && (
                <div className="summary-row discount-row" style={{ color: "#059669" }}>
                  <span>Coupon Discount ({appliedDiscount}%)</span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Express Cold-Chain Delivery</span>
                <span>
                  {shipping === 0 ? <strong style={{ color: "#059669" }}>FREE</strong> : `₹${shipping}`}
                </span>
              </div>

              {shipping > 0 && (
                <p className="free-shipping-hint">
                  Add ₹{(500 - discountedSubtotal).toLocaleString("en-IN")} more for FREE Delivery!
                </p>
              )}

              <hr className="summary-divider" />

              <div className="summary-row grand-total-row">
                <span>Total Payable</span>
                <span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>

              <button type="button" className="checkout-btn" onClick={handleCheckout}>
                Proceed to Checkout 🔒
              </button>

              <Link to="/medicines" className="continue-shopping-link">
                ← Add More Medicines
              </Link>

              <div className="trust-pills-footer">
                <span>🔒 256-Bit SSL Encrypted</span>
                <span>💊 100% Genuine Pharmacy Stock</span>
                <span>⚡ 2-Hour Cold-Chain Dispatch</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
