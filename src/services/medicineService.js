import {
  hasBackendConnection,
  getStoreMedicines,
  getStoreMedicineById,
  createMedicine as adminCreateMedicine,
  updateMedicine as adminUpdateMedicine,
  deleteMedicine as adminDeleteMedicine,
} from "./api";
import medicinesData from "../data/medicinesData";

const STORAGE_KEY = "pharma_medicines";
const VERSION_KEY = "pharma_medicines_v6";

export function initMedicines() {
  try {
    const isCurrentVersion = localStorage.getItem(VERSION_KEY) === "true";
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored || !isCurrentVersion) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(medicinesData));
      localStorage.setItem(VERSION_KEY, "true");
      return medicinesData;
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(medicinesData));
      return medicinesData;
    }

    return parsed;
  } catch {
    return medicinesData;
  }
}

export async function fetchAllMedicines(params = {}) {
  const localList = initMedicines();

  if (!hasBackendConnection()) {
    return localList;
  }

  try {
    const data = await getStoreMedicines(params);
    if (Array.isArray(data)) {
      return data;
    }
  } catch (err) {
    console.warn("Backend storefront API unavailable; using bundled medicines catalog:", err.message);
  }

  return localList;
}

export async function fetchMedicineById(id) {
  const localList = initMedicines();
  const localMatch = localList.find((m) => String(m.id) === String(id)) || null;

  if (!hasBackendConnection()) {
    return localMatch;
  }

  try {
    const data = await getStoreMedicineById(id);
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data;
    }
  } catch (err) {
    console.warn("Backend medicine detail API unavailable; using local fallback:", err.message);
  }

  return localMatch;
}

export async function createMedicine(newMedicine) {
  return await adminCreateMedicine(newMedicine);
}

export async function editMedicine(id, updatedData) {
  return await adminUpdateMedicine(id, updatedData);
}

export async function removeMedicine(id) {
  return await adminDeleteMedicine(id);
}
