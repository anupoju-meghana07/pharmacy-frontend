import api from "./api";
import medicinesData from "../data/medicinesData";

const STORAGE_KEY = "pharma_medicines";
const VERSION_KEY = "pharma_medicines_v5";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
   window.location.hostname === "127.0.0.1");

// Initialize localStorage with default medicines
export function initMedicines() {
  try {
    const isV5 = localStorage.getItem(VERSION_KEY) === "true";
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored || !isV5) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(medicinesData));
      localStorage.setItem(VERSION_KEY, "true");
      return medicinesData;
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(medicinesData));
      return medicinesData;
    }

    // Ensure Naproxen and other items retain authentic images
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

// Get all medicines (immediately returns offline/bundled data; syncs with API only on localhost)
export async function fetchAllMedicines() {
  const localList = initMedicines();

  if (!isLocalhost) {
    return localList;
  }

  try {
    const response = await api.get("/medicines", { timeout: 2000 });
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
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
  if (localFound) {
    return localFound;
  }

  if (isLocalhost) {
    try {
      const response = await api.get(`/medicines/${id}`, { timeout: 2000 });
      if (response.data) {
        return response.data;
      }
    } catch (err) {
      console.warn("Backend API not reachable; returning local medicine record:", err.message);
    }
  }

  return null;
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

  if (isLocalhost) {
    try {
      await api.post("/medicines", medicineWithId, { timeout: 2000 });
    } catch (err) {
      console.warn("Backend API unavailable; saved locally:", err.message);
    }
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

  if (isLocalhost) {
    try {
      await api.put(`/medicines/${id}`, updatedData, { timeout: 2000 });
    } catch (err) {
      console.warn("Backend API unavailable; updated locally:", err.message);
    }
  }

  return updatedData;
}

// Delete medicine
export async function removeMedicine(id) {
  const all = initMedicines();
  const updatedList = all.filter((m) => String(m.id) !== String(id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));

  if (isLocalhost) {
    try {
      await api.delete(`/medicines/${id}`, { timeout: 2000 });
    } catch (err) {
      console.warn("Backend API unavailable; deleted locally:", err.message);
    }
  }

  return true;
}
