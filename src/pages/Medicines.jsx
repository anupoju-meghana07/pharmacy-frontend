import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { isAdmin } from "../services/auth";
import useAutoRefresh from "../hooks/useAutoRefresh";
import MedicineCard from "../components/MedicineCard";
import "../styles/catalog.css";

function Medicines() {
  // Footer / Home links open this page like /medicines?category=Vitamins
  // (AppRoutes gives this page a new key when the URL changes)
  const [searchParams] = useSearchParams();

  const [medicines, setMedicines] = useState([]);

  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState(
    searchParams.get("brand") || "All"
  );
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [budget, setBudget] = useState("All");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState("default");

  const getMedicines = useCallback(async (isInitial = false) => {
    try {
      const response = await api.get("/medicines");
      setMedicines(response.data);
    } catch (error) {
      console.log("Error fetching medicines:", error);
      if (isInitial) {
        toast.error("Unable to load medicines. Is JSON Server running?");
      }
    }
  }, []);

  useAutoRefresh(getMedicines, 15000);

  async function deleteMedicine(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await api.delete(`/medicines/${id}`);

      setMedicines((previous) =>
        previous.filter((med) => String(med.id) !== String(id))
      );

      toast.success("Medicine deleted successfully!");
    } catch (error) {
      console.log("Error deleting medicine:", error);
      toast.error("Unable to delete medicine.");
    }
  }

  // Dropdown options and category pills are created from the real data
  const brands = [...new Set(medicines.map((med) => med.brand).filter(Boolean))];
  const categories = [
    "All",
    ...new Set(medicines.map((med) => med.category).filter(Boolean))
  ];

  // Step 1: Search + Filters
  const filteredMedicines = medicines.filter((med) => {
    const text = `${med.name} ${med.brand} ${med.category} ${med.dosageForm || ""}`.toLowerCase();

    const matchesSearch = text.includes(search.trim().toLowerCase());

    const matchesBrand =
      brand === "All" || med.brand === brand;

    const matchesCategory =
      category === "All" || med.category === category;

    const matchesBudget =
      budget === "All" ||
      (budget === "Low" && med.price < 50) ||
      (budget === "Medium" && med.price >= 50 && med.price <= 100) ||
      (budget === "High" && med.price > 100);

    const isAvailable = med.available !== false && Number(med.stock ?? 0) > 0;
    const matchesAvailability = !availableOnly || isAvailable;

    return (
      matchesSearch &&
      matchesBrand &&
      matchesCategory &&
      matchesBudget &&
      matchesAvailability
    );
  });

  // Step 2: Sorting
  if (sortBy === "priceLow") {
    filteredMedicines.sort((a, b) => a.price - b.price);
  } else if (sortBy === "priceHigh") {
    filteredMedicines.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    filteredMedicines.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  const hasFilters =
    search ||
    brand !== "All" ||
    category !== "All" ||
    budget !== "All" ||
    availableOnly ||
    sortBy !== "default";

  function clearFilters() {
    setSearch("");
    setBrand("All");
    setCategory("All");
    setBudget("All");
    setAvailableOnly(false);
    setSortBy("default");
  }

  return (
    <div className="catalog-page">
      <div className="catalog-hero">
        <div>
          <span className="subtag">Verified Formulations</span>
          <h1>Find Your Medicines &amp; Care</h1>
          <p>Compare authentic brands, vitamins and daily wellness products.</p>
        </div>

        {isAdmin() && (
          <Link to="/add-medicine" className="admin-cta">
            + Add New Medicine
          </Link>
        )}
      </div>

      <div className="pills-bar">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={category === item ? "pill active" : "pill"}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="filters-bar">
        <div className="search-wrapper">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search by medicine, brand or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" onClick={() => setSearch("")}>
              ✕
            </button>
          )}
        </div>

        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="All">All Brands</option>
          {brands.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        >
          <option value="All">Any Price</option>
          <option value="Low">Affordable (&lt; ₹50)</option>
          <option value="Medium">Standard (₹50 - ₹100)</option>
          <option value="High">Premium (&gt; ₹100)</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="default">Featured</option>
          <option value="priceLow">Price: Low to High</option>
          <option value="priceHigh">Price: High to Low</option>
          <option value="rating">Top Rated ⭐</option>
        </select>

        <label className="check-label">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          In stock only
        </label>
      </div>

      <div className="results-bar">
        <span>
          Showing <strong>{filteredMedicines.length}</strong> of {medicines.length} medicines
          {category !== "All" && ` in ${category}`}
        </span>

        {hasFilters && (
          <button type="button" onClick={clearFilters}>
            Reset All Filters ✕
          </button>
        )}
      </div>

      {filteredMedicines.length === 0 ? (
        <div className="empty-box">
          <div className="empty-icon">🔍</div>
          <h3>No medicines found</h3>
          <p>We could not find any medicine matching your filters.</p>
          <button type="button" onClick={clearFilters}>
            Clear Filters &amp; Show All
          </button>
        </div>
      ) : (
        <div className="rooms-grid">
          {filteredMedicines.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              medicine={medicine}
              onDelete={deleteMedicine}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Medicines;
