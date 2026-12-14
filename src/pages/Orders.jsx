import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { addToCart, setCart } from "../features/cartSlice";
import { hasBackendConnection, getMyOrdersApi, addToCartApi } from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!hasBackendConnection()) {
      try {
        const saved = JSON.parse(localStorage.getItem("orders") || "[]");
        setOrders(Array.isArray(saved) ? saved : []);
      } catch {
        setOrders([]);
      }
      setLoading(false);
      return;
    }

    setLoading(true);
    getMyOrdersApi()
      .then((res) => setOrders(Array.isArray(res) ? res : []))
      .catch(() => {
        toast.error("Could not load orders from db.json.");
        setOrders([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleReorder = async (orderItems) => {
    if (!orderItems || orderItems.length === 0) return;
    if (hasBackendConnection()) {
      try {
        let updatedCart = [];
        for (const item of orderItems) {
          updatedCart = await addToCartApi(
            {
              id: item.medicine_id || item.id,
              name: item.name,
              brand: item.brand,
              image: item.image,
              price: item.price,
            },
            item.quantity || 1
          );
        }
        dispatch(setCart(updatedCart));
        toast.success("All items from this order have been added to your Cart! 🛒");
        navigate("/cart");
        return;
      } catch (err) {
        toast.error(err.message || "Failed to reorder into db.json.");
        return;
      }
    }
    orderItems.forEach((item) => {
      dispatch(addToCart({
        id: item.medicine_id || item.id,
        name: item.name,
        brand: item.brand,
        image: item.image,
        price: item.price,
        quantity: item.quantity || 1
      }));
    });
    toast.success("All items from this order have been added to your Cart! 🛒");
    navigate("/cart");
  };

  return (
    <div className="orders-page-container">
      <div className="orders-header-bar">
        <div>
          <span className="page-subtag">Healthcare Purchase History</span>
          <h1>📦 My Medicine Orders ({orders.length})</h1>
          <p className="page-desc">
            Track your ongoing pharmacy deliveries, review FEFO batch receipts, and reorder prescriptions.
          </p>
        </div>

        {orders.length > 0 && (
          <Link to="/medicines" className="continue-browse-pill">
            ← Order More Medicines
          </Link>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "50px", color: "#64748b" }}>
          Loading your verified orders from database...
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">📦</div>
          <h2>No Past Orders Found</h2>
          <p>
            You haven't placed any medicine orders yet. Explore our verified pharmacy catalog and get essential healthcare delivered to your doorstep.
          </p>
          <Link to="/medicines" className="primary-action-btn">
            Explore Pharmacy Catalog
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.orderId} className="order-history-card">
              <div className="order-history-header">
                <div className="order-header-left">
                  <span className="order-id-label">Order #{order.orderId}</span>
                  <span className="order-date-text">Placed on {order.orderDate}</span>
                </div>
                <div className="order-header-right">
                  <span className="order-status-tag">✓ {order.status || "Confirmed"}</span>
                  <span className="order-total-badge">
                    ₹{order.totalAmount?.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="order-history-body">
                <div className="order-history-items">
                  <h4 className="section-small-title">Prescription Items ({order.items?.length || 0})</h4>
                  <div className="history-items-grid">
                    {order.items?.map((item, index) => (
                      <div key={item.id ? `${item.id}-${index}` : index} className="history-item-row">
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100";
                          }}
                        />
                        <div className="history-item-info">
                          <h4>{item.name}</h4>
                          <p className="item-brand-text">
                            Brand: {item.brand} {item.batch_number ? `• Batch #${item.batch_number}` : ""}
                          </p>
                          <p className="item-qty-text">Quantity: {item.quantity || 1} packs</p>
                          <p className="history-price">
                            ₹{(Number(item.total_price) || (item.price || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="order-history-details">
                  <div className="order-detail-block">
                    <h4>📍 Delivery Address</h4>
                    <p><strong>{order.shippingAddress?.fullName}</strong></p>
                    <p>{order.shippingAddress?.street}</p>
                    <p>
                      {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                    </p>
                    <p>Phone: +91 {order.shippingAddress?.phone}</p>
                  </div>

                  <div className="order-meta-info">
                    <p><strong>💳 Payment Mode:</strong> {order.paymentMethod}</p>
                    <p><strong>🚚 Estimated Delivery:</strong> {order.estimatedDelivery}</p>
                  </div>

                  <div className="order-history-actions">
                    <Link to={`/order-success/${order.orderId}`} state={{ order }} className="view-receipt-link">
                      📄 View Full Receipt
                    </Link>

                    <button type="button" className="reorder-action-btn" onClick={() => handleReorder(order.items)}>
                      🔄 Reorder Items
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
