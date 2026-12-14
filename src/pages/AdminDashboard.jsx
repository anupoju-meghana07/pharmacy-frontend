import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { PRIMARY_ADMIN_EMAIL } from "../services/auth";
import useAutoRefresh from "../hooks/useAutoRefresh";
import { formatDate } from "../utils/dates";
import {
  formatINR,
  getOrderTotals,
  groupOrders
} from "../utils/pricing";
import "../styles/admin.css";

function AdminDashboard() {
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);
  const [ordersApiMissing, setOrdersApiMissing] = useState(false);

  const [activeTab, setActiveTab] = useState("orders");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadData = useCallback(async (isInitial = false) => {
    if (!isInitial) {
      setRefreshing(true);
    }

    try {
      let missingOrdersEndpoint = false;
      const [medsResponse, ordersResponse, usersResponse] =
        await Promise.all([
          api.get("/medicines"),
          api.get("/orders").catch((err) => {
            if (err.response?.status === 404) {
              missingOrdersEndpoint = true;
              return { data: JSON.parse(localStorage.getItem("orders") || "[]") };
            }
            throw err;
          }),
          api.get("/users")
        ]);

      setOrdersApiMissing(missingOrdersEndpoint);
      setMedicines(medsResponse.data);

      setOrders(
        [...ordersResponse.data].sort((a, b) =>
          (b.createdAt || "").localeCompare(a.createdAt || "")
        )
      );

      setUsers(usersResponse.data);
      setLastSynced(new Date());
    } catch (error) {
      console.log("Error loading dashboard:", error);
      if (isInitial) {
        toast.error("Unable to load dashboard data.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useAutoRefresh(loadData, 10000);

  // ---------- Statistics ----------

  const grouped = groupOrders(orders);

  const revenue = grouped.reduce((sum, group) => {
    return sum + getOrderTotals(group).total;
  }, 0);

  const confirmedCount = orders.filter(
    (order) => order.status === "confirmed"
  ).length;

  const cancelledCount = orders.length - confirmedCount;

  // ---------- Actions ----------

  async function cancelOrder(id) {
    if (!window.confirm("Cancel this order?")) {
      return;
    }

    try {
      await api.patch(`/orders/${id}`, { status: "cancelled" });
    } catch (error) {
      if (error.response?.status === 404) {
        const localOrders = JSON.parse(localStorage.getItem("orders") || "[]").map((o) =>
          o.id === id ? { ...o, status: "cancelled" } : o
        );
        localStorage.setItem("orders", JSON.stringify(localOrders));
      } else {
        console.log(error);
        toast.error("Unable to cancel order.");
        return;
      }
    }

    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status: "cancelled" } : order
      )
    );

    toast.success("Order cancelled.");
  }

  async function toggleAvailability(medicine) {
    const nextAvailable = !(medicine.available !== false);
    try {
      await api.patch(`/medicines/${medicine.id}`, {
        available: nextAvailable
      });

      setMedicines((previous) =>
        previous.map((item) =>
          item.id === medicine.id
            ? { ...item, available: nextAvailable }
            : item
        )
      );

      toast.success(
        nextAvailable
          ? `"${medicine.name}" is now available.`
          : `"${medicine.name}" is now marked unavailable.`
      );
    } catch (error) {
      console.log(error);
      toast.error("Unable to update medicine.");
    }
  }

  async function deleteMedicine(medicine) {
    if (!window.confirm(`Delete "${medicine.name}"?`)) {
      return;
    }

    try {
      await api.delete(`/medicines/${medicine.id}`);

      setMedicines((previous) =>
        previous.filter((item) => item.id !== medicine.id)
      );

      toast.success("Medicine deleted.");
    } catch (error) {
      console.log(error);
      toast.error("Unable to delete medicine.");
    }
  }

  if (loading) {
    return <h2 className="page-loading">Loading dashboard...</h2>;
  }

  const visibleOrders = orders.filter(
    (order) => statusFilter === "all" || order.status === statusFilter
  );

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <span className="subtag">Admin Panel</span>
          <h1>Pharmacy Dashboard</h1>
          {lastSynced && (
            <small className="sync-status">
              🔄 Auto-syncing every 10s • Last updated{" "}
              {lastSynced.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
              })}
            </small>
          )}
        </div>

        <div className="admin-actions-bar">
          <button
            type="button"
            className="admin-refresh-btn"
            onClick={() => loadData(false)}
            disabled={refreshing}
          >
            {refreshing ? "Syncing..." : "↻ Refresh"}
          </button>

          <Link to="/add-medicine" className="admin-add">
            + Add New Medicine
          </Link>
        </div>
      </div>

      {ordersApiMissing && (
        <div className="admin-sync-warning">
          <strong>Backend Note:</strong> The connected Render backend does not expose{" "}
          <code>/orders</code> yet, so orders shown here are only from this browser.
          Deploy the latest <code>pharmacy-backend</code> commit to sync orders across all devices.
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-card">
          <span>💊</span>
          <strong>{medicines.length}</strong>
          <p>Total Medicines</p>
        </div>

        <div className="stat-card">
          <span>📦</span>
          <strong>{confirmedCount}</strong>
          <p>Confirmed Orders</p>
        </div>

        <div className="stat-card">
          <span>❌</span>
          <strong>{cancelledCount}</strong>
          <p>Cancelled Orders</p>
        </div>

        <div className="stat-card">
          <span>💰</span>
          <strong>{formatINR(revenue)}</strong>
          <p>Total Revenue</p>
        </div>

        <div className="stat-card">
          <span>👥</span>
          <strong>{users.length}</strong>
          <p>Registered Users</p>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          Orders ({orders.length})
        </button>

        <button
          className={activeTab === "medicines" ? "active" : ""}
          onClick={() => setActiveTab("medicines")}
        >
          Medicines ({medicines.length})
        </button>

        <button
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          Users ({users.length})
        </button>
      </div>

      {activeTab === "orders" && (
        <div className="admin-card">
          <div className="admin-toolbar">
            <label>Status:</label>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {visibleOrders.length === 0 ? (
            <p className="admin-empty">No orders found.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Patient</th>
                    <th>Medicine</th>
                    <th>Delivery</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.orderId || order.id}</td>
                      <td>
                        {order.patientName || order.userName}
                        {order.patientPhone && (
                          <small>{order.patientPhone}</small>
                        )}
                      </td>
                      <td>
                        {order.medicineName}
                        <small>{order.brand} • Qty: {order.quantity}</small>
                      </td>
                      <td>
                        {formatDate(order.createdAt)}
                        {order.estimatedDelivery && (
                          <small>Est: {formatDate(order.estimatedDelivery)}</small>
                        )}
                      </td>
                      <td>
                        {formatINR(order.totalPrice)}
                        <small>{order.paymentMethod || "-"}</small>
                      </td>
                      <td>
                        <span className={`status ${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        {order.status === "confirmed" && (
                          <button
                            className="row-btn danger"
                            onClick={() => cancelOrder(order.id)}
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "medicines" && (
        <div className="admin-card">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Price / pack</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {medicines.map((medicine) => {
                  const isAvailable = medicine.available !== false;
                  return (
                    <tr key={medicine.id}>
                      <td>
                        {medicine.name}
                        <small>{medicine.brand} • {medicine.strength}</small>
                      </td>
                      <td>{medicine.category}</td>
                      <td>{medicine.stock} units</td>
                      <td>{formatINR(medicine.price)}</td>
                      <td>
                        <button
                          className={
                            isAvailable ? "toggle on" : "toggle off"
                          }
                          onClick={() => toggleAvailability(medicine)}
                        >
                          {isAvailable ? "Available" : "Unavailable"}
                        </button>
                      </td>
                      <td className="action-cell">
                        <Link
                          to={`/edit-medicine/${medicine.id}`}
                          className="row-btn"
                        >
                          Edit
                        </Link>

                        <button
                          className="row-btn danger"
                          onClick={() => deleteMedicine(medicine)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="admin-card">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Orders</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span
                        className={
                          user.role === "admin" ||
                          String(user.email || "").trim().toLowerCase() ===
                            PRIMARY_ADMIN_EMAIL.toLowerCase()
                            ? "role admin"
                            : "role"
                        }
                      >
                        {String(user.email || "").trim().toLowerCase() ===
                        PRIMARY_ADMIN_EMAIL.toLowerCase()
                          ? "admin"
                          : user.role || "user"}
                      </span>
                    </td>
                    <td>
                      {
                        orders.filter(
                          (order) => String(order.userId) === String(user.id)
                        ).length
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
