import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { getUser, isAdmin } from "../services/auth";
import { formatDate } from "../utils/dates";
import {
  TAX_PERCENT,
  formatINR,
  getOrderTotals,
  groupOrders
} from "../utils/pricing";
import "../styles/checkout.css";

function OrderSuccess() {
  const { orderId } = useParams();
  const user = getUser();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getOrder() {
      try {
        const params = isAdmin()
          ? { orderId }
          : { orderId, userId: user.id };
        const response = await api.get("/orders", { params });

        if (response.data.length > 0) {
          setGroup(groupOrders(response.data)[0]);
        }
      } catch (error) {
        if (error.response?.status === 404) {
          const localOrders = JSON.parse(localStorage.getItem("orders") || "[]").filter(
            (o) =>
              o.orderId === orderId &&
              (isAdmin() || String(o.userId) === String(user.id))
          );
          if (localOrders.length > 0) {
            setGroup(groupOrders(localOrders)[0]);
          }
        } else {
          console.log("Error fetching order receipt:", error);
        }
      } finally {
        setLoading(false);
      }
    }

    getOrder();
  }, [orderId, user.id]);

  if (loading) {
    return <h2 className="page-loading">Loading your order receipt...</h2>;
  }

  if (!group) {
    return (
      <div className="empty-box">
        <h2>Order not found</h2>
        <p>We could not find the details for #{orderId}.</p>
        <Link to="/medicines" className="primary-link">
          Back to Medicines
        </Link>
      </div>
    );
  }

  const first = group.orders[0];
  const totals = getOrderTotals(group);

  return (
    <div className="success-page">
      <div className="success-banner">
        <div className="success-icon">✓</div>
        <h1>Order Confirmed!</h1>
        <p>
          Thank you for choosing PharmaCare. A confirmation has been
          prepared for {first.patientEmail || user.email}.
        </p>

        <div className="success-meta">
          <span><strong>Order ID:</strong> #{group.orderId}</span>
          <span><strong>Payment:</strong> {first.paymentMethod}</span>
          <span><strong>Status:</strong> {first.paymentStatus}</span>
          {first.estimatedDelivery && (
            <span><strong>Est. Delivery:</strong> {formatDate(first.estimatedDelivery)}</span>
          )}
        </div>
      </div>

      <div className="success-grid">
        <div className="info-card">
          <h3>👤 Patient &amp; Delivery Details</h3>
          <p><strong>{first.patientName}</strong></p>
          <p>{first.patientEmail}</p>
          <p>+91 {first.patientPhone}</p>
          {first.shippingAddress && (
            <p>
              {first.shippingAddress.street}, {first.shippingAddress.city},{" "}
              {first.shippingAddress.state} - {first.shippingAddress.pincode}
            </p>
          )}
          <p className="muted">Please verify seal integrity upon doorstep delivery.</p>
        </div>

        <div className="info-card">
          <h3>💊 Ordered Medicines ({group.orders.length})</h3>

          {group.orders.map((order) => (
            <div key={order.id} className="receipt-row">
              <img
                src={order.image}
                alt={order.medicineName}
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";
                }}
              />

              <div>
                <h4>{order.medicineName}</h4>
                <p>{order.brand} • {order.category}</p>
                <p>Quantity: {order.quantity} pack(s) × {formatINR(order.pricePerUnit)}</p>
              </div>

              <strong>{formatINR(order.totalPrice)}</strong>
            </div>
          ))}

          <hr />

          <div className="summary-row">
            <span>Medicines Subtotal</span>
            <span>{formatINR(totals.subtotal)}</span>
          </div>

          {totals.discount > 0 && (
            <div className="summary-row discount">
              <span>Discount ({first.discountPercent}%)</span>
              <span>-{formatINR(totals.discount)}</span>
            </div>
          )}

          <div className="summary-row">
            <span>Taxes (GST {first.taxPercent || TAX_PERCENT}%)</span>
            <span>{formatINR(totals.tax)}</span>
          </div>

          <div className="summary-row">
            <span>Express Delivery</span>
            <span>{totals.shipping === 0 ? "FREE" : formatINR(totals.shipping)}</span>
          </div>

          <hr />

          <div className="summary-row total">
            <span>Total</span>
            <span>{formatINR(totals.total)}</span>
          </div>
        </div>
      </div>

      <div className="success-actions">
        <Link to="/orders" className="primary-link">
          View My Orders
        </Link>
        <Link to="/medicines" className="secondary-link">
          Continue Browsing
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
