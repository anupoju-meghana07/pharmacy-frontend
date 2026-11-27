import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { clearCart } from "../features/cartSlice";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const directItem = location.state?.directItem;
  const cartItems = useSelector((state) => state.cart || []);
  const itemsToOrder = directItem ? [directItem] : cartItems;

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [address, setAddress] = useState({
    fullName: storedUser?.name || "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [paymentMethod, setPaymentMethod] = useState("card"); // 'card' | 'upi' | 'netbanking' | 'cod'

  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    cardHolder: storedUser?.name || "",
    expiry: "",
    cvv: ""
  });

  const [upiMethod, setUpiMethod] = useState("gpay"); // 'gpay' | 'phonepe' | 'paytm' | 'id'
  const [upiId, setUpiId] = useState("");

  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");

  const subtotal = itemsToOrder.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );

  const shipping = subtotal > 499 || itemsToOrder.length === 0 ? 0 : 49;
  const totalAmount = subtotal + shipping;

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = value.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardDetails({ ...cardDetails, cardNumber: formatted });
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setCardDetails({ ...cardDetails, expiry: value });
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();

    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      toast.warning("Please log in to place a medicine order.");
      navigate("/login", { state: { from: location } });
      return;
    }

    // Validate Address
    if (
      !address.fullName ||
      !address.phone ||
      !address.street ||
      !address.city ||
      !address.state ||
      !address.pincode
    ) {
      toast.error("Please fill in all delivery address fields.");
      return;
    }

    if (address.phone.trim().length < 10) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (address.pincode.trim().length !== 6) {
      toast.error("Please enter a valid 6-digit PIN code.");
      return;
    }

    // Validate Payment
    if (paymentMethod === "card") {
      const cleanNum = cardDetails.cardNumber.replace(/\s/g, "");
      if (cleanNum.length < 16) {
        toast.error("Please enter a valid 16-digit card number.");
        return;
      }
      if (!cardDetails.cardHolder.trim()) {
        toast.error("Please enter the name on your card.");
        return;
      }
      if (cardDetails.expiry.length < 5) {
        toast.error("Please enter a valid expiry date (MM/YY).");
        return;
      }
      if (cardDetails.cvv.length < 3) {
        toast.error("Please enter a valid 3-digit CVV.");
        return;
      }
    } else if (paymentMethod === "upi" && upiMethod === "id") {
      if (!upiId || !upiId.includes("@")) {
        toast.error("Please enter a valid UPI ID (e.g., username@okhdfcbank).");
        return;
      }
    }

    // Processing Simulation
    setIsProcessing(true);
    setProcessingStep("Connecting to secure healthcare gateway...");

    setTimeout(() => {
      setProcessingStep("Verifying pharmacist prescription & batch security...");
    }, 800);

    setTimeout(() => {
      setProcessingStep("Authorizing transaction securely...");
    }, 1500);

    setTimeout(() => {
      const orderId = `PHARMA-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;

      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 2);

      const deliveryFormatted = deliveryDate.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
      });

      const orderData = {
        orderId,
        orderDate: new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short"
        }),
        estimatedDelivery: deliveryFormatted,
        items: itemsToOrder,
        shippingAddress: address,
        paymentMethod:
          paymentMethod === "card"
            ? `Card (ending in ${cardDetails.cardNumber.slice(-4)})`
            : paymentMethod === "upi"
            ? `UPI (${upiMethod.toUpperCase()}${upiId ? `: ${upiId}` : ""})`
            : paymentMethod === "netbanking"
            ? `Net Banking (${selectedBank})`
            : "Cash on Delivery (COD)",
        subtotal,
        shipping,
        totalAmount,
        status: "Confirmed"
      };

      // Save order to localStorage
      const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      existingOrders.unshift(orderData);
      localStorage.setItem("orders", JSON.stringify(existingOrders));

      // Clear cart if ordered from cart
      if (!directItem) {
        dispatch(clearCart());
      }

      setIsProcessing(false);
      toast.success("Order placed successfully! 🚚💊 Your prescription is confirmed.");

      navigate(`/order-success/${orderId}`, {
        state: { order: orderData }
      });
    }, 2200);
  };

  if (itemsToOrder.length === 0) {
    return (
      <div className="empty-state-card" style={{ margin: "50px auto" }}>
        <div className="empty-state-icon">🛒</div>
        <h2>No Medicines Selected For Checkout</h2>
        <p>Please select a medicine or add healthcare supplies to your cart first.</p>
        <Link to="/medicines" className="primary-action-btn">
          Explore Medicines Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page-container">
      {isProcessing && (
        <div className="processing-overlay">
          <div className="processing-modal">
            <div className="payment-spinner"></div>
            <h3>Processing Payment</h3>
            <p className="processing-status">{processingStep}</p>
            <p className="security-notice">🔒 256-Bit SSL Encrypted Healthcare Checkout</p>
          </div>
        </div>
      )}

      <h1 className="page-title">Checkout & Payment</h1>

      <form onSubmit={handlePlaceOrder} className="checkout-layout">
        <div className="checkout-main-content">
          {/* Section 1: Delivery Address */}
          <div className="checkout-card">
            <h2 className="checkout-section-heading">
              <span className="step-badge">1</span> Delivery & Patient Address
            </h2>

            <div className="form-grid">
              <div className="form-group full-width">
                <label>Recipient / Patient Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="e.g. Megha Anupoju"
                  value={address.fullName}
                  onChange={handleAddressChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>10-Digit Mobile Number *</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="e.g. 9876543210"
                  maxLength="10"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      phone: e.target.value.replace(/\D/g, "")
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Delivery PIN Code *</label>
                <input
                  type="text"
                  name="pincode"
                  placeholder="e.g. 500081"
                  maxLength="6"
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: e.target.value.replace(/\D/g, "")
                    })
                  }
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Address (Flat, House no., Apartment, Street) *</label>
                <input
                  type="text"
                  name="street"
                  placeholder="House No., Street Name, Landmark"
                  value={address.street}
                  onChange={handleAddressChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>City / Town *</label>
                <input
                  type="text"
                  name="city"
                  placeholder="e.g. Hyderabad"
                  value={address.city}
                  onChange={handleAddressChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  placeholder="e.g. Telangana"
                  value={address.state}
                  onChange={handleAddressChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Payment Method */}
          <div className="checkout-card">
            <h2 className="checkout-section-heading">
              <span className="step-badge">2</span> Select Secure Payment Method
            </h2>

            <div className="payment-tabs">
              <button
                type="button"
                className={`payment-tab-btn ${paymentMethod === "card" ? "active" : ""}`}
                onClick={() => setPaymentMethod("card")}
              >
                💳 Credit / Debit Card
              </button>

              <button
                type="button"
                className={`payment-tab-btn ${paymentMethod === "upi" ? "active" : ""}`}
                onClick={() => setPaymentMethod("upi")}
              >
                ⚡ UPI / QR
              </button>

              <button
                type="button"
                className={`payment-tab-btn ${paymentMethod === "netbanking" ? "active" : ""}`}
                onClick={() => setPaymentMethod("netbanking")}
              >
                🏦 Net Banking
              </button>

              <button
                type="button"
                className={`payment-tab-btn ${paymentMethod === "cod" ? "active" : ""}`}
                onClick={() => setPaymentMethod("cod")}
              >
                💵 Cash on Delivery
              </button>
            </div>

            {/* Card Form */}
            {paymentMethod === "card" && (
              <div className="payment-body">
                <div className="card-mockup-banner">
                  <span>Supported: Visa, MasterCard, RuPay, Maestro (All Indian Banks)</span>
                </div>

                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Card Number</label>
                    <input
                      type="text"
                      placeholder="4532 1234 5678 9012"
                      value={cardDetails.cardNumber}
                      onChange={handleCardNumberChange}
                      maxLength="19"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Name on Card</label>
                    <input
                      type="text"
                      placeholder="Cardholder Name"
                      value={cardDetails.cardHolder}
                      onChange={(e) =>
                        setCardDetails({
                          ...cardDetails,
                          cardHolder: e.target.value
                        })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={handleExpiryChange}
                      maxLength="5"
                    />
                  </div>

                  <div className="form-group">
                    <label>CVV / CVC</label>
                    <input
                      type="password"
                      placeholder="3 digits"
                      maxLength="3"
                      value={cardDetails.cvv}
                      onChange={(e) =>
                        setCardDetails({
                          ...cardDetails,
                          cvv: e.target.value.replace(/\D/g, "")
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* UPI Form */}
            {paymentMethod === "upi" && (
              <div className="payment-body">
                <p className="payment-subtitle">
                  Choose your UPI application or enter your Virtual Payment Address (VPA):
                </p>

                <div className="upi-options-grid">
                  <label className={`upi-radio-card ${upiMethod === "gpay" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="upiMethod"
                      value="gpay"
                      checked={upiMethod === "gpay"}
                      onChange={() => setUpiMethod("gpay")}
                    />
                    <span>Google Pay</span>
                  </label>

                  <label className={`upi-radio-card ${upiMethod === "phonepe" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="upiMethod"
                      value="phonepe"
                      checked={upiMethod === "phonepe"}
                      onChange={() => setUpiMethod("phonepe")}
                    />
                    <span>PhonePe</span>
                  </label>

                  <label className={`upi-radio-card ${upiMethod === "paytm" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="upiMethod"
                      value="paytm"
                      checked={upiMethod === "paytm"}
                      onChange={() => setUpiMethod("paytm")}
                    />
                    <span>Paytm UPI</span>
                  </label>

                  <label className={`upi-radio-card ${upiMethod === "id" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="upiMethod"
                      value="id"
                      checked={upiMethod === "id"}
                      onChange={() => setUpiMethod("id")}
                    />
                    <span>Enter UPI ID</span>
                  </label>
                </div>

                {upiMethod === "id" && (
                  <div className="form-group" style={{ marginTop: "15px" }}>
                    <label>Enter Your UPI ID (e.g. mobile@upi, yourname@okhdfcbank)</label>
                    <input
                      type="text"
                      placeholder="username@okhdfcbank"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Net Banking */}
            {paymentMethod === "netbanking" && (
              <div className="payment-body">
                <p className="payment-subtitle">
                  Select your bank to proceed with direct Net Banking transfer:
                </p>

                <div className="form-group">
                  <label>Choose Bank</label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="bank-select"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    <option value="Punjab National Bank">Punjab National Bank</option>
                    <option value="Bank of Baroda">Bank of Baroda</option>
                  </select>
                </div>
              </div>
            )}

            {/* COD */}
            {paymentMethod === "cod" && (
              <div className="payment-body">
                <div className="cod-info-box">
                  <span className="cod-icon">💵</span>
                  <div>
                    <h4>Pay On Delivery (Cash / UPI at Doorstep)</h4>
                    <p>
                      Pay securely with cash or scan the delivery agent's UPI QR code when your medicine package arrives.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="checkout-sidebar">
          <div className="summary-card">
            <h2>Order Prescription ({itemsToOrder.length})</h2>

            <div className="checkout-items-preview">
              {itemsToOrder.map((item) => (
                <div key={item.id} className="checkout-item-row">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100";
                    }}
                  />
                  <div className="checkout-item-meta">
                    <h4>{item.name}</h4>
                    <p>
                      Qty: {item.quantity || 1} × ₹{(Number(item.price) || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="checkout-item-price">
                    ₹{((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <hr className="summary-divider" />

            <div className="summary-row">
              <span>Medicines Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Express Delivery Fee</span>
              <span>
                {shipping === 0 ? (
                  <strong style={{ color: "#059669" }}>FREE</strong>
                ) : (
                  `₹${shipping}`
                )}
              </span>
            </div>

            <hr className="summary-divider" />

            <div className="summary-row grand-total-row">
              <span>Total Payable</span>
              <span>₹{totalAmount.toLocaleString("en-IN")}</span>
            </div>

            <button type="submit" className="pay-now-btn">
              {paymentMethod === "cod"
                ? `Place Order (₹${totalAmount.toLocaleString("en-IN")})`
                : `Pay ₹${totalAmount.toLocaleString("en-IN")} & Complete Order 🔒`}
            </button>

            <p className="guarantee-badge">
              🛡️ 100% Verified Clinical Stocks & Cold-Chain Delivery Guarantee
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Checkout;
