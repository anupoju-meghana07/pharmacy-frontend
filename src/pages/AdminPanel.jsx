import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchAllMedicines, removeMedicine } from "../services/medicineService";

function AdminPanel() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [isAdmin, setIsAdmin] = useState(
    () => localStorage.getItem("userRole") === "admin" || localStorage.getItem("isAdmin") === "true"
  );

  useEffect(() => {
    fetchMedicines();

    function handleAuthUpdate() {
      setIsAdmin(localStorage.getItem("userRole") === "admin" || localStorage.getItem("isAdmin") === "true");
    }
    window.addEventListener("authChange", handleAuthUpdate);
    return () => window.removeEventListener("authChange", handleAuthUpdate);
  }, []);

  async function fetchMedicines() {
    try {
      setLoading(true);
      const data = await fetchAllMedicines();
      setMedicines(data || []);
    } catch (err) {
      console.error("Failed to fetch medicines for admin panel:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteMedicine(id, name) {
    const confirmed = window.confirm(`Are you sure you want to remove "${name}" from inventory?`);
    if (!confirmed) return;

    try {
      await removeMedicine(id);
      setMedicines((prev) => prev.filter((m) => String(m.id) !== String(id)));
      toast.success(`Medicine "${name}" deleted successfully! 🗑️`);
    } catch (err) {
      console.error("Error deleting medicine:", err);
      toast.error("Failed to delete medicine.");
    }
  }

  function handleInstantAdminSwitch() {
    const adminUser = { name: "Pharmacy Admin", email: "admin@pharma.com", role: "admin" };
    localStorage.setItem("user", JSON.stringify(adminUser));
    localStorage.setItem("userRole", "admin");
    localStorage.setItem("isAdmin", "true");
    localStorage.setItem("isLoggedIn", "true");
    setIsAdmin(true);
    window.dispatchEvent(new Event("authChange"));
    toast.success("👑 Switched to Administrator Mode! Full management privileges active.");
  }

  // Calculate metrics
  const totalMedicines = medicines.length;
  const totalStockUnits = medicines.reduce((sum, m) => sum + (Number(m.stock) || 45), 0);
  const lowStockMedicines = medicines.filter((m) => (Number(m.stock) || 45) < 30);
  const totalValuation = medicines.reduce(
    (sum, m) => sum + (Number(m.price) || 0) * (Number(m.stock) || 45),
    0
  );

  // Filter medicines
  const filteredMedicines = medicines.filter((m) => {
    const matchesSearch =
      (m.name && m.name.toLowerCase().includes(search.toLowerCase())) ||
      (m.brand && m.brand.toLowerCase().includes(search.toLowerCase()));
    const matchesCat =
      selectedCategory === "All" ||
      (m.category && m.category.toLowerCase() === selectedCategory.toLowerCase());
    return matchesSearch && matchesCat;
  });

  const categories = ["All", "Pain Relief", "Vitamins", "Cough and Cold", "Digestive Health", "Allergy", "Personal Care", "Hydration"];

  return (
    <div className="admin-page-container">
      {/* Admin Header */}
      <div className="admin-header-row">
        <div>
          <div className="admin-role-badge">
            <span>🛡️ OFFICIAL CONTROL DESK</span>
            <span className={isAdmin ? "status-tag-active" : "status-tag-guest"}>
              {isAdmin ? "👑 ADMIN ACTIVE" : "👤 GUEST / CUSTOMER MODE"}
            </span>
          </div>
          <h1 className="admin-title">Pharmacy Inventory & Admin Panel</h1>
          <p className="admin-subtitle">
            Manage pharmaceutical stock levels, batch pricing, catalog additions, and regulatory clinical data.
          </p>
        </div>

        <div className="admin-header-actions">
          {!isAdmin ? (
            <button
              type="button"
              className="quick-admin-toggle-btn"
              onClick={handleInstantAdminSwitch}
            >
              👑 Instant Switch to Admin Mode
            </button>
          ) : (
            <Link to="/add-medicine" className="admin-primary-add-btn">
              ➕ Add New Medicine
            </Link>
          )}
        </div>
      </div>

      {/* Analytics KPI Metric Cards */}
      <div className="admin-metrics-grid">
        <div className="metric-card">
          <div className="metric-icon bg-emerald">💊</div>
          <div className="metric-data">
            <span className="metric-label">Total Medicines</span>
            <strong className="metric-value">{totalMedicines}</strong>
            <span className="metric-trend text-emerald">↑ Active in Catalog</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon bg-blue">📦</div>
          <div className="metric-data">
            <span className="metric-label">Total Stock Units</span>
            <strong className="metric-value">{totalStockUnits.toLocaleString("en-IN")}</strong>
            <span className="metric-trend text-blue">In Central Warehouse</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon bg-amber">⚠️</div>
          <div className="metric-data">
            <span className="metric-label">Low Stock Alerts</span>
            <strong className="metric-value text-amber">{lowStockMedicines.length}</strong>
            <span className="metric-trend text-amber">Needs Reorder (&lt;30 units)</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon bg-purple">💰</div>
          <div className="metric-data">
            <span className="metric-label">Inventory Valuation</span>
            <strong className="metric-value">₹{totalValuation.toLocaleString("en-IN")}</strong>
            <span className="metric-trend text-purple">Asset Value</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Category Filter */}
      <div className="admin-filter-bar">
        <div className="admin-search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search medicine name, salt, or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="admin-filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill-btn ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Management Table */}
      <div className="admin-table-wrapper">
        <div className="table-top-bar">
          <h3>
            Catalog Inventory Table ({filteredMedicines.length} of {totalMedicines})
          </h3>
          <Link to="/add-medicine" className="table-add-link">
            + Add Medicine
          </Link>
        </div>

        {loading ? (
          <div className="admin-loading">Loading inventory catalog...</div>
        ) : filteredMedicines.length === 0 ? (
          <div className="admin-empty-table">
            <p>No medicines found matching "{search}".</p>
          </div>
        ) : (
          <table className="admin-inventory-table">
            <thead>
              <tr>
                <th>Medicine Details</th>
                <th>Category</th>
                <th>Manufacturer / Brand</th>
                <th>Unit Price</th>
                <th>Stock Units</th>
                <th>Expiry Date</th>
                <th>Stock Status</th>
                <th style={{ textAlign: "right" }}>Management Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map((m) => {
                const stockCount = Number(m.stock) || 45;
                const isLow = stockCount < 30;

                return (
                  <tr key={m.id}>
                    <td>
                      <div className="med-row-info">
                        <img
                          src={m.image}
                          alt={m.name}
                          className="med-thumb-img"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100";
                          }}
                        />
                        <div>
                          <Link to={`/medicines/${m.id}`} className="med-table-name">
                            {m.name}
                          </Link>
                          <span className="med-table-strength">
                            {m.strength || m.dosage || "Clinical formulation"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="cat-table-badge">{m.category || "General"}</span>
                    </td>

                    <td className="brand-table-text">{m.brand}</td>

                    <td className="price-table-text">₹{m.price}</td>

                    <td>
                      <strong className={isLow ? "text-amber" : "text-emerald"}>
                        {stockCount} packs
                      </strong>
                    </td>

                    <td className="expiry-table-text">{m.expiryDate || "12/2027"}</td>

                    <td>
                      <span className={`status-pill ${isLow ? "low-stock" : "in-stock"}`}>
                        {isLow ? "⚠️ Low Stock" : "✓ In Stock"}
                      </span>
                    </td>

                    <td style={{ textAlign: "right" }}>
                      <div className="table-row-actions">
                        <Link
                          to={`/medicines/${m.id}`}
                          className="action-pill view-action"
                          title="View public details"
                        >
                          👁️ View
                        </Link>

                        <Link
                          to={`/edit-medicine/${m.id}`}
                          className="action-pill edit-action"
                          title="Admin: Edit medicine"
                        >
                          ✏️ Edit
                        </Link>

                        <button
                          type="button"
                          className="action-pill delete-action"
                          onClick={() => handleDeleteMedicine(m.id, m.name)}
                          title="Admin: Delete medicine"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
