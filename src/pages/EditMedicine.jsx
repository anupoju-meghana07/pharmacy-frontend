import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";
import ImagePreview from "../components/ImagePreview";

function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [medicine, setMedicine] = useState({
    name: "",
    brand: "",
    manufacturer: "",
    category: "",
    dosageForm: "",
    strength: "",
    expiryDate: "",
    price: "",
    stock: "",
    rating: "",
    image: "",
    description: "",
    features: ""
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getMedicine() {
      try {
        const response = await api.get(`/medicines/${id}`);
        const data = response.data;

        setMedicine({
          ...data,
          features: Array.isArray(data.features) ? data.features.join(", ") : ""
        });
      } catch (error) {
        console.log("Error fetching medicine:", error);
        toast.error("Medicine not found.");
        navigate("/medicines");
      } finally {
        setLoading(false);
      }
    }

    getMedicine();
  }, [id, navigate]);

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
      const updatedMedicine = {
        ...medicine,
        price: Number(medicine.price),
        stock: Number(medicine.stock),
        rating: Number(medicine.rating),
        available: Number(medicine.stock) > 0,
        features: medicine.features
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      };

      await api.put(`/medicines/${id}`, updatedMedicine);

      toast.success("Medicine updated successfully!");

      navigate("/medicines");
    } catch (error) {
      console.log("Error updating medicine:", error);
      toast.error("Unable to update medicine.");
    }
  }

  if (loading) {
    return <h2 className="page-loading">Loading medicine...</h2>;
  }

  return (
    <div className="form-container">
      <h1>Edit Medicine</h1>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Medicine Name"
          value={medicine.name}
          onChange={handleChange}
          required
        />

        <input
          name="brand"
          placeholder="Brand"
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
          placeholder="Category"
          value={medicine.category}
          onChange={handleChange}
          required
        />

        <input
          name="dosageForm"
          placeholder="Dosage Form"
          value={medicine.dosageForm}
          onChange={handleChange}
          required
        />

        <input
          name="strength"
          placeholder="Strength"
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
          placeholder="Price per pack"
          min="1"
          value={medicine.price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="stock"
          placeholder="Stock units"
          min="0"
          value={medicine.stock}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="rating"
          placeholder="Rating"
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
          placeholder="Medicine Description"
          value={medicine.description}
          onChange={handleChange}
          required
        />

        <input
          name="features"
          placeholder="Key Features (comma separated)"
          value={medicine.features}
          onChange={handleChange}
          required
        />

        <button type="submit">
          Update Medicine
        </button>
      </form>
    </div>
  );
}

export default EditMedicine;
