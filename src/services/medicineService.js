import api from "./api";
import medicinesData from "../data/medicinesData";

const STORAGE_KEY = "pharma_medicines";
const VERSION_KEY = "pharma_medicines_v4";

// Initialize localStorage with default medicines or upgrade image URLs
export function initMedicines() {
  try {
    const isV4 = localStorage.getItem(VERSION_KEY) === "true";
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored || !isV4) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(medicinesData));
      localStorage.setItem(VERSION_KEY, "true");
      return medicinesData;
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(medicinesData));
      return medicinesData;
    }

    // Refresh default items with latest authentic images (including requested Naproxen link)
    const updated = parsed.map((item) => {
      if (
        String(item.id) === "DsM_BLjRXu0" ||
        (item.name && item.name.toLowerCase().includes("naproxen"))
      ) {
        return {
          ...item,
          image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaHJLm_jol23rx6a9Z-4njIsUYy612TfQvr5-9OonP2w&s=10"
        };
      }
      const match = medicinesData.find((m) => String(m.id) === String(item.id));
      if (match && match.image) {
        return { ...item, image: match.image, brand: item.brand || match.brand };
      }
      return item;
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return medicinesData;
  }
}

// Get all medicines (checks API first, falls back cleanly to localStorage / bundled data)
export async function fetchAllMedicines() {
  const localList = initMedicines();

  try {
    const response = await api.get("/medicines", { timeout: 3000 });
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      // Merge with any custom local items
      const merged = [...response.data];
      localList.forEach((localItem) => {
        if (!merged.some((m) => String(m.id) === String(localItem.id))) {
          merged.push(localItem);
        }
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch (err) {
    console.warn("Backend API not reachable; serving stored pharmacy catalog:", err.message);
  }

  return localList;
}

// Get single medicine by ID
export async function fetchMedicineById(id) {
  const all = initMedicines();
  const localFound = all.find((m) => String(m.id) === String(id));

  try {
    const response = await api.get(`/medicines/${id}`, { timeout: 3000 });
    if (response.data) {
      return response.data;
    }
  } catch (err) {
    console.warn("Backend API not reachable; returning local medicine record:", err.message);
  }

  return localFound || null;
}

// Add a new medicine
export async function createMedicine(newMedicine) {
  const all = initMedicines();
  const medicineWithId = {
    ...newMedicine,
    id: newMedicine.id || String(Date.now()),
    price: Number(newMedicine.price) || 50,
    stock: Number(newMedicine.stock) || 50,
    rating: Number(newMedicine.rating) || 4.5
  };

  const updated = [medicineWithId, ...all];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  try {
    await api.post("/medicines", medicineWithId, { timeout: 3000 });
  } catch (err) {
    console.warn("Backend API unavailable; saved locally:", err.message);
  }

  return medicineWithId;
}

// Update existing medicine
export async function editMedicine(id, updatedData) {
  const all = initMedicines();
  const updatedList = all.map((m) =>
    String(m.id) === String(id) ? { ...m, ...updatedData } : m
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));

  try {
    await api.put(`/medicines/${id}`, updatedData, { timeout: 3000 });
  } catch (err) {
    console.warn("Backend API unavailable; updated locally:", err.message);
  }

  return updatedData;
}

// Delete medicine
export async function removeMedicine(id) {
  const all = initMedicines();
  const updatedList = all.filter((m) => String(m.id) !== String(id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));

  try {
    await api.delete(`/medicines/${id}`, { timeout: 3000 });
  } catch (err) {
    console.warn("Backend API unavailable; deleted locally:", err.message);
  }

  return true;
}
