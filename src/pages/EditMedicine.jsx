import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchMedicineById, editMedicine } from "../services/medicineService";

function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    image: "",
    description: "",
    category: "Pain Relief",
    price: 30,
    stock: 50
  });

  useEffect(() => {
    getMedicine();
  }, [id]);

  async function getMedicine() {
    const data = await fetchMedicineById(id);
    if (data) {
      setFormData(data);
    }
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await editMedicine(id, formData);
    toast.success(`Medicine "${formData.name}" updated successfully! ✏️`);
    navigate("/medicines");
  }

  return (
    <div className="form-container">
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>✏️ Edit Medicine Details</h2>
      <form onSubmit={handleSubmit}>
        <label>Medicine Name</label>
        <input type="text" name="name" value={formData.name || ""} onChange={handleChange} required />

        <label>Brand</label>
        <input type="text" name="brand" value={formData.brand || ""} onChange={handleChange} required />

        <label>Category</label>
        <select name="category" value={formData.category || "Pain Relief"} onChange={handleChange} style={{ padding: "10px", width: "100%", marginBottom: "12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}>
          <option value="Pain Relief">Pain Relief</option>
          <option value="Vitamins">Vitamins</option>
          <option value="Cough and Cold">Cough and Cold</option>
          <option value="Digestive Health">Digestive Health</option>
          <option value="Allergy">Allergy</option>
          <option value="Personal Care">Personal Care</option>
          <option value="Hydration">Hydration</option>
        </select>

        <label>Unit Price (₹)</label>
        <input type="number" name="price" value={formData.price || 0} onChange={handleChange} required />

        <label>Stock Units</label>
        <input type="number" name="stock" value={formData.stock || 0} onChange={handleChange} />

        <label>Image URL</label>
        <input type="text" name="image" value={formData.image || ""} onChange={handleChange} />

        <label>Description</label>
        <textarea name="description" value={formData.description || ""} onChange={handleChange} rows="4" />

        <button type="submit" className="submit-btn">Update Medicine</button>
      </form>
    </div>
  );
}

export default EditMedicine;
