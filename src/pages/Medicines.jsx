import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { fetchAllMedicines, removeMedicine, initMedicines } from "../services/medicineService";
import { hasBackendConnection } from "../services/api";
import MedicineCard from "../components/MedicineCard";
import { Link, useSearchParams } from "react-router-dom";
import { isAuthorizedAdmin } from "../services/authService";

function Medicines() {
  const [searchParams] = useSearchParams();
  const [medicines, setMedicines] = useState(() =>
    hasBackendConnection() ? [] : initMedicines()
  );
  const [loading, setLoading] = useState(() => hasBackendConnection());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [priceRange, setPriceRange] = useState("All");
  const [sort, setSort] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = isAuthorizedAdmin(user?.email, user);

  async function getMedicinesList() {
    if (hasBackendConnection()) setLoading(true);
    try {
      const data = await fetchAllMedicines();
      setMedicines(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch medicines from db.json. Run 'npm run server'.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getMedicinesList();
  }, []);

  async function deleteMedicine(id) {
    if (window.confirm("Are you sure you want to remove this medicine from the catalog?")) {
      try {
        await removeMedicine(id);
        setMedicines((prev) => prev.filter((medicine) => String(medicine.id) !== String(id)));
        toast.success("Medicine removed/deactivated successfully! 🗑️");
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.detail || "Failed to delete medicine.");
      }
    }
  }

  const filteredMedicines = medicines.filter((medicine) => {
    const searchMatch = medicine.name
      ? medicine.name.toLowerCase().includes(search.toLowerCase()) ||
        (medicine.brand && medicine.brand.toLowerCase().includes(search.toLowerCase())) ||
        (medicine.generic_name && medicine.generic_name.toLowerCase().includes(search.toLowerCase()))
      : false;

    const categoryMatch =
      category === "All" ||
      (medicine.category && medicine.category.toLowerCase() === category.toLowerCase()) ||
      (category === "Cough and Cold" &&
        medicine.category &&
        (medicine.category.toLowerCase().includes("cough") ||
          medicine.category.toLowerCase().includes("cold")));

    const isAffordable = medicine.price < 50;
    const isStandard = medicine.price >= 50 && medicine.price <= 100;
    const isPremium = medicine.price > 100;

    const priceRangeMatch =
      priceRange === "All" ||
      (priceRange === "Affordable" && isAffordable) ||
      (priceRange === "Standard" && isStandard) ||
      (priceRange === "Premium" && isPremium);

    return searchMatch && categoryMatch && priceRangeMatch;
  });

  const finalMedicines = [...filteredMedicines];
  if (sort === "high") {
    finalMedicines.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sort === "low") {
    finalMedicines.sort((a, b) => (a.rating || 0) - (b.rating || 0));
  }

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: "15px"
        }}
      >
        <h1>Available Medicines</h1>
        {isAdmin && (
          <Link to="/admin/medicines" className="add-btn" style={{ marginBottom: 0 }}>
            ⚙️ Manage in Admin Panel
          </Link>
        )}
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search Medicine, Brand or Generic..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          <option value="Pain Relief">Pain Relief</option>
          <option value="Cough and Cold">Cough & Cold</option>
          <option value="Vitamins">Vitamins</option>
          <option value="Personal Care">Personal Care</option>
          <option value="Allergy">Allergy</option>
          <option value="Digestive Health">Digestive Health</option>
          <option value="Hydration">Hydration</option>
        </select>
        <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
          <option value="All">All Price Ranges</option>
          <option value="Affordable">Affordable (&lt; ₹50)</option>
          <option value="Standard">Standard (₹50 - ₹100)</option>
          <option value="Premium">Premium (&gt; ₹100)</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort Rating</option>
          <option value="high">Rating: High To Low</option>
          <option value="low">Rating: Low To High</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#64748b" }}>
          Loading verified formulations from pharmacy inventory...
        </div>
      ) : finalMedicines.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            background: "white",
            borderRadius: "15px",
            marginTop: "20px",
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.05)"
          }}
        >
          <h3>No medicines found matching your criteria.</h3>
          <button
            className="view-btn"
            style={{ marginTop: "15px" }}
            onClick={() => {
              setSearch("");
              setCategory("All");
              setPriceRange("All");
              setSort("");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="products">
          {finalMedicines.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              medicine={medicine}
              onDelete={isAdmin ? deleteMedicine : null}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default Medicines;
