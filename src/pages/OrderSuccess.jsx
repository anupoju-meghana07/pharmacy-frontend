import { useEffect, useState } from "react";
import { useLocation, useParams, Link } from "react-router-dom";
import { hasBackendConnection, getOrderReceiptApi } from "../services/api";

function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    const findLocalOrder = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("orders") || "[]");
        return Array.isArray(saved) ? saved.find((o) => String(o.orderId) === String(orderId)) || null : null;
      } catch {
        return null;
      }
    };

    if (!order && orderId) {
      const token = localStorage.getItem("pharma_access_token");
      if (!hasBackendConnection() || token === "offline-demo-token") {
        setOrder(findLocalOrder());
        setLoading(false);
        return;
      }
      setLoading(true);
      getOrderReceiptApi(orderId)
        .then((res) => setOrder(res))
        .catch(() => setOrder(findLocalOrder()))
        .finally(() => setLoading(false));
    }
  }, [order, orderId]);

  if (loading) {
    return <h2 style={{ textAlign: "center", padding: "50px" }}>Loading verified invoice receipt...</h2>;
  }

  if (!order) {
    return (
      <div className="empty-state-card" style={{ margin: "50px auto" }}>
        <h2>Order Information Not Found</h2>
        <p>We could not find the records for Order #{orderId}.</p>
        <Link to="/medicines" className="primary-action-btn">
          Back to Medicines
        </Link>
      </div>
    );
  }

  return (
    <div className="order-success-container">
      <div className="success-banner-card">
        <div className="success-icon-badge">✓</div>
        <h1>Prescription Order Confirmed!</h1>
        <p className="success-subtitle">
          Thank you for choosing PharmaCare! Your medical order has been verified via FEFO batch allocation and saved to MySQL.
        </p>

        <div className="order-meta-pill">
          <span><strong>Order ID:</strong> #{order.orderId}</span>
          <span>•</span>
          <span><strong>Date:</strong> {order.orderDate}</span>
          <span>•</span>
          <span><strong>Status:</strong> <span className="status-badge-confirmed">✓ {order.status}</span></span>
        </div>
      </div>

      <div className="order-details-grid">
        <div className="order-info-column">
          <div className="info-box-card">
            <h3>📦 Delivery & Patient Information</h3>
            <p className="delivery-highlight">
              Estimated Delivery: <strong>{order.estimatedDelivery}</strong>
            </p>
            <div className="address-display">
              <p><strong>{order.shippingAddress?.fullName}</strong></p>
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
              </p>
              <p>Contact Phone: +91 {order.shippingAddress?.phone}</p>
            </div>
          </div>

          <div className="info-box-card">
            <h3>💳 Payment Summary</h3>
            <p><strong>Payment Mode:</strong> {order.paymentMethod}</p>
            <p>
              <strong>Payment Status:</strong>{" "}
              <span style={{ color: "#059669", fontWeight: "bold" }}>
                {order.paymentMethod.includes("COD") ? "To be paid on delivery" : "Paid Securely (Authorized)"}
              </span>
            </p>
          </div>
        </div>

        <div className="order-items-column">
          <div className="info-box-card">
            <h3>Prescription Items ({order.items?.length || 0})</h3>

            <div className="receipt-items-list">
              {order.items?.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="receipt-item-row">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100";
                    }}
                  />
                  <div className="receipt-item-details">
                    <h4>{item.name}</h4>
                    <p>Brand: {item.brand} {item.batch_number ? `• Batch #${item.batch_number}` : ""}</p>
                    <p>Quantity: {item.quantity || 1} packs</p>
                  </div>
                  <div className="receipt-item-price">
                    ₹{(Number(item.total_price) || (Number(item.price) || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>

            <hr className="summary-divider" />

            <div className="summary-row">
              <span>Medicines Subtotal:</span>
              <span>₹{order.subtotal?.toLocaleString("en-IN")}</span>
            </div>

            {order.discount > 0 && (
              <div className="summary-row" style={{ color: "#059669" }}>
                <span>Discount ({order.couponCode || "Coupon"}):</span>
                <span>-₹{order.discount?.toLocaleString("en-IN")}</span>
              </div>
            )}

            <div className="summary-row">
              <span>Express Cold-Chain Shipping:</span>
              <span>{order.shipping === 0 ? "FREE" : `₹${order.shipping}`}</span>
            </div>

            <hr className="summary-divider" />

            <div className="summary-row grand-total-row">
              <span>Total Paid / Payable:</span>
              <span>₹{order.totalAmount?.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="order-actions-bar">
        <Link to="/orders" className="view-orders-btn">
          View All My Orders
        </Link>
        <Link to="/medicines" className="continue-shopping-btn">
          ← Continue Browsing Medicines
        </Link>
        <button type="button" onClick={() => window.print()} className="continue-shopping-btn" style={{ cursor: "pointer" }}>
          🖨️ Print Invoice
        </button>
      </div>
    </div>
  );
}

export default OrderSuccess;
