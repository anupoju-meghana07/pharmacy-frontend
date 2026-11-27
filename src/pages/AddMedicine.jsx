import { useState } from "react";
import { createMedicine } from "../services/medicineService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AddMedicine() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    image: "",
    description: "",
    category: "Pain Relief",
    price: 30,
    stock: 50,
    dosageForm: "Tablet",
    strength: "500 mg",
    expiryDate: "2027-12-31",
    rating: 4.6
  });

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.warning("Please enter a medicine name.");
      return;
    }

    await createMedicine({
      ...formData,
      image: formData.image || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600"
    });

    toast.success(`"${formData.name}" added to inventory successfully! 💊`);
    navigate("/medicines");
  }

  return (
    <div className="form-container">
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>➕ Add New Medicine</h2>
      <form onSubmit={handleSubmit}>
        <label>Medicine Name</label>
        <input
          type="text"
          name="name"
          placeholder="e.g. Paracetamol 500"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>Brand / Manufacturer</label>
        <input
          type="text"
          name="brand"
          placeholder="e.g. Cipla, Abbott, Micro Labs"
          value={formData.brand}
          onChange={handleChange}
          required
        />

        <label>Category</label>
        <select name="category" value={formData.category} onChange={handleChange} style={{ padding: "10px", width: "100%", marginBottom: "12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}>
          <option value="Pain Relief">Pain Relief</option>
          <option value="Vitamins">Vitamins</option>
          <option value="Cough and Cold">Cough and Cold</option>
          <option value="Digestive Health">Digestive Health</option>
          <option value="Allergy">Allergy</option>
          <option value="Personal Care">Personal Care</option>
          <option value="Hydration">Hydration</option>
        </select>

        <label>Unit Price (₹)</label>
        <input
          type="number"
          name="price"
          placeholder="Price in INR"
          value={formData.price}
          onChange={handleChange}
          required
        />

        <label>Stock Units</label>
        <input
          type="number"
          name="stock"
          placeholder="Stock quantity"
          value={formData.stock}
          onChange={handleChange}
        />

        <label>Image URL</label>
        <input
          type="text"
          name="image"
          placeholder="Image URL"
          value={formData.image}
          onChange={handleChange}
        />

        <label>Description & Clinical Instructions</label>
        <textarea
          name="description"
          placeholder="Describe usage, dosage, and precautions"
          value={formData.description}
          onChange={handleChange}
          rows="4"
        />

        <button type="submit" className="submit-btn">
          Add Medicine to Inventory
        </button>
      </form>
    </div>
  );
}

export default AddMedicine;
