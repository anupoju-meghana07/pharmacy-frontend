import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";
import ImagePreview from "../components/ImagePreview";

function AddMedicine() {
  const navigate = useNavigate();

  const [medicine, setMedicine] = useState({
    name: "",
    brand: "",
    manufacturer: "",
    category: "",
    dosageForm: "Tablet",
    strength: "",
    expiryDate: "2027-12-31",
    price: "",
    stock: "",
    rating: "",
    image: "",
    description: "",
    available: true,
    features: ""
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setMedicine({
      ...medicine,
      [name]: value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const newMedicine = {
        ...medicine,
        price: Number(medicine.price),
        stock: Number(medicine.stock),
        rating: Number(medicine.rating),
        features: medicine.features
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      };

      await api.post("/medicines", newMedicine);

      toast.success("Medicine added successfully!");

      navigate("/medicines");
    } catch (error) {
      console.log("Error adding medicine:", error);
      toast.error("Unable to add medicine.");
    }
  }

  return (
    <div className="form-container">
      <h1>Add New Medicine</h1>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Medicine Name (e.g. Dolo 650)"
          value={medicine.name}
          onChange={handleChange}
          required
        />

        <input
          name="brand"
          placeholder="Brand (e.g. Micro Labs)"
          value={medicine.brand}
          onChange={handleChange}
          required
        />

        <input
          name="manufacturer"
          placeholder="Manufacturer"
          value={medicine.manufacturer}
          onChange={handleChange}
          required
        />

        <input
          name="category"
          placeholder="Category (e.g. Pain Relief, Vitamins)"
          value={medicine.category}
          onChange={handleChange}
          required
        />

        <input
          name="dosageForm"
          placeholder="Dosage Form (Tablet, Syrup, Capsule)"
          value={medicine.dosageForm}
          onChange={handleChange}
          required
        />

        <input
          name="strength"
          placeholder="Strength (e.g. 500 mg)"
          value={medicine.strength}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="expiryDate"
          value={medicine.expiryDate}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Unit Price (₹)"
          min="1"
          value={medicine.price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="stock"
          placeholder="Available Stock Units"
          min="0"
          value={medicine.stock}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="rating"
          placeholder="Rating (0 to 5)"
          min="0"
          max="5"
          step="0.1"
          value={medicine.rating}
          onChange={handleChange}
          required
        />

        <input
          name="image"
          placeholder="Image URL"
          value={medicine.image}
          onChange={handleChange}
          required
        />

        <ImagePreview url={medicine.image} alt={medicine.name} />

        <textarea
          name="description"
          placeholder="Medicine Description & Indications"
          value={medicine.description}
          onChange={handleChange}
          required
        />

        <input
          name="features"
          placeholder="Key Features (Tablet form, 500 mg strength, Pack of 10)"
          value={medicine.features}
          onChange={handleChange}
          required
        />

        <button type="submit">
          Add Medicine
        </button>
      </form>
    </div>
  );
}

export default AddMedicine;
