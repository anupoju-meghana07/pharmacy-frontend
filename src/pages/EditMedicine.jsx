import { useEffect } from "react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    image: "",
    description: ""
  });

  useEffect(() => {
    getMedicine();
  }, []);

  async function getMedicine() {
    const response = await api.get(`/medicines/${id}`);
    setFormData(response.data);
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await api.put(`/medicines/${id}`, formData);
    navigate("/medicines");
  }

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit}>
        <input type="text" name="name" value={formData.name} onChange={handleChange} />
        <input type="text" name="brand" value={formData.brand} onChange={handleChange} />
        <input type="text" name="image" value={formData.image} onChange={handleChange} />
        <textarea name="description" value={formData.description} onChange={handleChange} />
        <button className="submit-btn">Update Medicine</button>
      </form>
    </div>
  );
}
export default EditMedicine;
