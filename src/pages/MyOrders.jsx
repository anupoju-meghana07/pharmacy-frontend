import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { getUser } from "../services/auth";
import useAutoRefresh from "../hooks/useAutoRefresh";
import { formatDate } from "../utils/dates";
import {
  formatINR,
  getOrderTotals,
  groupOrders
} from "../utils/pricing";
import "../styles/orders.css";

function MyOrders() {
  const user = getUser();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getOrders = useCallback(async (isInitial = false) => {
    try {
      const response = await api.get("/orders", {
        params: { userId: user.id }
      });

      const sorted = [...response.data].sort(
        (a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")
      );

      setOrders(sorted);
    } catch (error) {
      if (error.response?.status === 404) {
        const localOrders = JSON.parse(localStorage.getItem("orders") || "[]")
          .filter((o) => String(o.userId) === String(user.id))
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setOrders(localOrders);
      } else {
        console.log("Error fetching orders:", error);
        if (isInitial) {
          toast.error("Unable to load your orders.");
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useAutoRefresh(getOrders, 15000);

  async function cancelOrder(id) {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this medicine item?"
    );

    if (!confirmCancel) {
      return;
    }

    try {
      await api.patch(`/orders/${id}`, {
        status: "cancelled"
      });
    } catch (error) {
      if (error.response?.status === 404) {
        const localOrders = JSON.parse(localStorage.getItem("orders") || "[]").map((o) =>
          o.id === id ? { ...o, status: "cancelled" } : o
        );
        localStorage.setItem("orders", JSON.stringify(localOrders));
      } else {
        console.log("Error cancelling order:", error);
        toast.error("Unable to cancel order.");
        return;
      }
    }

    setOrders((previous) =>
      previous.map((order) =>
        order.id === id
          ? { ...order, status: "cancelled" }
          : order
      )
    );

    toast.success("Order cancelled.");
  }

  if (loading) {
    return <h2 className="page-loading">Loading orders...</h2>;
  }

  if (orders.length === 0) {
    return (
      <div className="empty-box">
        <div className="empty-icon">📦</div>
        <h1>My Orders</h1>
        <p>You have no medicine orders yet.</p>
        <Link to="/medicines" className="primary-link">
          Browse Medicines
        </Link>
      </div>
    );
  }

  const groups = groupOrders(orders);

  return (
    <div className="bookings-page">
      <h1>My Orders</h1>

      {groups.map((group) => {
        const first = group.orders[0];
        const totals = getOrderTotals(group);

        return (
          <div className="reservation-card" key={group.orderId}>
            <div className="reservation-header">
              <div>
                <strong>Order #{group.orderId}</strong>
                <span>
                  Placed on{" "}
                  {new Date(first.createdAt).toLocaleDateString("en-IN", {
                    dateStyle: "medium"
                  })}
                  {first.estimatedDelivery && ` • Est. Delivery: ${formatDate(first.estimatedDelivery)}`}
                </span>
              </div>

              <div className="reservation-total">
                <span>{formatINR(totals.total)}</span>
                {first.paymentMethod && <small>{first.paymentMethod}</small>}
              </div>
            </div>

            {group.orders.map((order) => (
              <div className="booking-card" key={order.id}>
                <img
                  src={order.image}
                  alt={order.medicineName}
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80";
                  }}
                />

                <div className="booking-info">
                  <h3>{order.medicineName}</h3>
                  <p>{order.brand} • {order.category}</p>
                  <p>Quantity: {order.quantity} pack(s) × {formatINR(order.pricePerUnit)}</p>
                  <p><strong>Item total: {formatINR(order.totalPrice)}</strong></p>

                  <span className={`status ${order.status}`}>
                    {order.status}
                  </span>
                </div>

                {order.status === "confirmed" && (
                  <button
                    className="cancel-btn"
                    onClick={() => cancelOrder(order.id)}
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            ))}

            <Link
              to={`/order-success/${group.orderId}`}
              className="receipt-link"
            >
              View Receipt →
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export default MyOrders;
