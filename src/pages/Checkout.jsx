import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import api from "../services/api";
import { getUser } from "../services/auth";
import { clearCart } from "../features/cartSlice";
import { addDays, todayString } from "../utils/dates";
import {
  COUPONS,
  TAX_PERCENT,
  calculateTotals,
  formatINR
} from "../utils/pricing";
import "../styles/checkout.css";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  const directItem = location.state?.directItem;
  const cartItems = useSelector((state) => state.cart.items);
  const coupon = useSelector((state) => state.cart.coupon);

  const items = directItem ? [directItem] : cartItems;
  const discountPercent = directItem ? 0 : COUPONS[coupon] || 0;
  const totals = calculateTotals(items, discountPercent);

  const [address, setAddress] = useState({
    fullName: user?.name || "",
    phone: "",
    email: user?.email || "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [paymentMethod, setPaymentMethod] = useState("card");

  const [card, setCard] = useState({
    number: "",
    holder: "",
    expiry: "",
    cvv: ""
  });

  const [upiMethod, setUpiMethod] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [bank, setBank] = useState("HDFC Bank");

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");

  function handleAddressChange(e) {
    setAddress({ ...address, [e.target.name]: e.target.value });
  }

  function handleCardNumber(e) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, "$1 ");

    setCard({ ...card, number: formatted });
  }

  function handleExpiry(e) {
    let value = e.target.value.replace(/\D/g, "").slice(0, 4);

    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }

    setCard({ ...card, expiry: value });
  }

  function validate() {
    if (
      !address.fullName.trim() ||
      !address.email.trim() ||
      !address.street.trim() ||
      !address.city.trim() ||
      !address.state.trim()
    ) {
      return "Please fill in all delivery address fields.";
    }

    if (address.phone.length !== 10) {
      return "Please enter a valid 10-digit mobile number.";
    }

    if (address.pincode.length !== 6) {
      return "Please enter a valid 6-digit PIN code.";
    }

    if (paymentMethod === "card") {
      if (card.number.replace(/\s/g, "").length < 16) {
        return "Please enter a valid 16-digit card number.";
      }
      if (!card.holder.trim()) {
        return "Please enter the cardholder name.";
      }
      if (card.expiry.length < 5) {
        return "Please enter a valid expiry date (MM/YY).";
      }
      if (card.cvv.length < 3) {
        return "Please enter a valid 3-digit CVV.";
      }
    }

    if (paymentMethod === "upi" && upiMethod === "id" && !upiId.includes("@")) {
      return "Please enter a valid UPI ID (for example name@okhdfcbank).";
    }

    return "";
  }

  function getPaymentLabel() {
    if (paymentMethod === "card") {
      return `Card (ending ${card.number.slice(-4)})`;
    }

    if (paymentMethod === "upi") {
      return `UPI (${upiMethod === "id" ? upiId : upiMethod.toUpperCase()})`;
    }

    if (paymentMethod === "netbanking") {
      return `Net Banking (${bank})`;
    }

    return "Cash on Delivery (COD)";
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function handlePlaceOrder(e) {
    e.preventDefault();

    const error = validate();

    if (error) {
      toast.error(error);
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Verify medicine stock availability in db.json
      setProcessingStep("Checking medicine stock in pharmacy inventory...");

      const liveStockMap = {};
      for (const item of items) {
        const res = await api.get(`/medicines/${item.id}`);
        const med = res.data;
        const availableStock = Number(med.stock ?? 0);
        if (med.available === false || availableStock < Number(item.quantity || 1)) {
          toast.error(`"${item.name}" does not have enough stock (${availableStock} available).`);
          setIsProcessing(false);
          return;
        }
        liveStockMap[item.id] = availableStock;
      }

      // 2. Simulated payment gateway
      setProcessingStep("Connecting to secure payment gateway...");
      await wait(700);

      setProcessingStep("Authorizing transaction...");
      await wait(700);

      // 3. Save order records to db.json and update stock
      setProcessingStep("Confirming your prescription order...");

      const orderId = `PH-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;
      const paymentLabel = getPaymentLabel();
      const estimatedDelivery = addDays(todayString(), 2);

      for (const item of items) {
        const qty = Number(item.quantity || 1);
        const orderRecord = {
          id: `${orderId}-${item.id}`,
          orderId,
          medicineId: item.id,
          medicineName: item.name,
          brand: item.brand,
          category: item.category,
          image: item.image,
          userId: user.id,
          userName: user.name,
          patientName: address.fullName.trim(),
          patientPhone: address.phone,
          patientEmail: address.email.trim(),
          shippingAddress: {
            fullName: address.fullName.trim(),
            phone: address.phone,
            street: address.street.trim(),
            city: address.city.trim(),
            state: address.state.trim(),
            pincode: address.pincode.trim()
          },
          quantity: qty,
          pricePerUnit: Number(item.price),
          totalPrice: Number(item.price) * qty,
          discountPercent,
          taxPercent: TAX_PERCENT,
          estimatedDelivery,
          paymentMethod: paymentLabel,
          paymentStatus:
            paymentMethod === "cod" ? "Pay on delivery" : "Paid",
          status: "confirmed",
          createdAt: new Date().toISOString()
        };

        try {
          await api.post("/orders", orderRecord);
        } catch (orderErr) {
          if (orderErr.response?.status === 404) {
            const localOrders = JSON.parse(localStorage.getItem("orders") || "[]");
            localOrders.unshift(orderRecord);
            localStorage.setItem("orders", JSON.stringify(localOrders));
          } else {
            throw orderErr;
          }
        }

        const nextStock = Math.max(0, liveStockMap[item.id] - qty);
        await api.patch(`/medicines/${item.id}`, {
          stock: nextStock,
          available: nextStock > 0
        });
      }

      if (!directItem) {
        dispatch(clearCart());
      }

      toast.success("Order confirmed! 🎉");

      navigate(`/order-success/${orderId}`, { replace: true });
    } catch (err) {
      console.log("Error placing order:", err);
      toast.error("Unable to complete order. Is JSON Server running?");
    } finally {
      setIsProcessing(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="empty-box">
        <h2>Nothing to check out</h2>
        <p>Select a medicine or add items to your cart first.</p>
        <Link to="/medicines" className="primary-link">
          Explore Medicines
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      {isProcessing && (
        <div className="processing-overlay">
          <div className="processing-modal">
            <div className="spinner"></div>
            <h3>Processing Order</h3>
            <p>{processingStep}</p>
            <small>🔒 Please do not refresh this page</small>
          </div>
        </div>
      )}

      <h1>Checkout &amp; Payment</h1>

      <form onSubmit={handlePlaceOrder} className="checkout-layout">
        <div className="checkout-main">
          <div className="checkout-card">
            <h2><span className="step">1</span> Delivery Details</h2>

            <div className="form-grid">
              <div className="full">
                <label>Full Name *</label>
                <input
                  name="fullName"
                  value={address.fullName}
                  onChange={handleAddressChange}
                  placeholder="Patient or recipient name"
                  required
                />
              </div>

              <div>
                <label>Mobile Number *</label>
                <input
                  name="phone"
                  maxLength="10"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      phone: e.target.value.replace(/\D/g, "")
                    })
                  }
                  placeholder="10-digit mobile number"
                  required
                />
              </div>

              <div>
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={address.email}
                  onChange={handleAddressChange}
                  required
                />
              </div>

              <div className="full">
                <label>Street Address *</label>
                <input
                  name="street"
                  value={address.street}
                  onChange={handleAddressChange}
                  placeholder="House / Flat No., Building, Street"
                  required
                />
              </div>

              <div>
                <label>City *</label>
                <input
                  name="city"
                  value={address.city}
                  onChange={handleAddressChange}
                  placeholder="City"
                  required
                />
              </div>

              <div>
                <label>State *</label>
                <input
                  name="state"
                  value={address.state}
                  onChange={handleAddressChange}
                  placeholder="State"
                  required
                />
              </div>

              <div>
                <label>PIN Code *</label>
                <input
                  name="pincode"
                  maxLength="6"
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: e.target.value.replace(/\D/g, "")
                    })
                  }
                  placeholder="6-digit PIN code"
                  required
                />
              </div>
            </div>
          </div>

          <div className="checkout-card">
            <h2><span className="step">2</span> Payment Method</h2>

            <div className="payment-tabs">
              {[
                ["card", "💳 Card"],
                ["upi", "⚡ UPI"],
                ["netbanking", "🏦 Net Banking"],
                ["cod", "💊 Cash on Delivery"]
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={paymentMethod === value ? "active" : ""}
                  onClick={() => setPaymentMethod(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            {paymentMethod === "card" && (
              <div className="form-grid">
                <div className="full">
                  <label>Card Number</label>
                  <input
                    value={card.number}
                    onChange={handleCardNumber}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                  />
                </div>

                <div className="full">
                  <label>Cardholder Name</label>
                  <input
                    value={card.holder}
                    onChange={(e) =>
                      setCard({ ...card, holder: e.target.value })
                    }
                    placeholder="Name printed on card"
                  />
                </div>

                <div>
                  <label>Expiry</label>
                  <input
                    value={card.expiry}
                    onChange={handleExpiry}
                    placeholder="MM/YY"
                    maxLength="5"
                  />
                </div>

                <div>
                  <label>CVV</label>
                  <input
                    type="password"
                    maxLength="3"
                    value={card.cvv}
                    onChange={(e) =>
                      setCard({
                        ...card,
                        cvv: e.target.value.replace(/\D/g, "")
                      })
                    }
                    placeholder="3 digits"
                  />
                </div>
              </div>
            )}

            {paymentMethod === "upi" && (
              <div>
                <div className="upi-options">
                  {[
                    ["gpay", "Google Pay"],
                    ["phonepe", "PhonePe"],
                    ["paytm", "Paytm"],
                    ["id", "Enter UPI ID"]
                  ].map(([value, label]) => (
                    <label
                      key={value}
                      className={upiMethod === value ? "selected" : ""}
                    >
                      <input
                        type="radio"
                        name="upiMethod"
                        checked={upiMethod === value}
                        onChange={() => setUpiMethod(value)}
                      />
                      {label}
                    </label>
                  ))}
                </div>

                {upiMethod === "id" && (
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="username@okhdfcbank"
                  />
                )}
              </div>
            )}

            {paymentMethod === "netbanking" && (
              <div>
                <label>Choose Bank</label>
                <select value={bank} onChange={(e) => setBank(e.target.value)}>
                  <option>HDFC Bank</option>
                  <option>State Bank of India (SBI)</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {paymentMethod === "cod" && (
              <div className="info-box">
                💊 Pay the full amount when your medicine order arrives at your
                doorstep. Your order is confirmed right away.
              </div>
            )}

            <p className="demo-note">
              Demo only: no real payment is charged and card details are never saved.
            </p>
          </div>
        </div>

        <div className="checkout-sidebar">
          <div className="summary-card">
            <h2>Your Order ({items.length})</h2>

            {items.map((item) => (
              <div key={item.id} className="checkout-item">
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";
                  }}
                />

                <div>
                  <h4>{item.name}</h4>
                  <p>{item.brand}</p>
                  <p>{item.quantity || 1} pack(s) × {formatINR(item.price)}</p>
                </div>

                <strong>{formatINR(item.price * (item.quantity || 1))}</strong>
              </div>
            ))}

            <hr />

            <div className="summary-row">
              <span>Medicines Subtotal</span>
              <span>{formatINR(totals.subtotal)}</span>
            </div>

            {totals.discount > 0 && (
              <div className="summary-row discount">
                <span>Discount ({discountPercent}%)</span>
                <span>-{formatINR(totals.discount)}</span>
              </div>
            )}

            <div className="summary-row">
              <span>Taxes (GST {TAX_PERCENT}%)</span>
              <span>{formatINR(totals.tax)}</span>
            </div>

            <div className="summary-row">
              <span>Express Delivery</span>
              <span>{totals.shipping === 0 ? "FREE" : formatINR(totals.shipping)}</span>
            </div>

            <hr />

            <div className="summary-row total">
              <span>Total Payable</span>
              <span>{formatINR(totals.total)}</span>
            </div>

            <button type="submit" className="pay-btn" disabled={isProcessing}>
              {paymentMethod === "cod"
                ? `Confirm Order (${formatINR(totals.total)})`
                : `Pay ${formatINR(totals.total)} & Confirm`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Checkout;
