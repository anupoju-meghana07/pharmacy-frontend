
import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

function AddMedicine() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    image: "",
    description: ""
  });

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    await api.post(
      "/medicines",
      formData
    );

    navigate("/medicines");
  }

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="name"
          placeholder="Medicine Name"
          onChange={handleChange}
        />

        <input
          type="text"
          name="brand"
          placeholder="Brand"
          onChange={handleChange}
        />

        <input
          type="text"
          name="image"
          placeholder="Image URL"
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Description"
          onChange={handleChange}
        />

        <button className="submit-btn">
          Add Medicine
        </button>

      </form>
    </div>
  );
}

export default AddMedicine;

