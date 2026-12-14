import {
  hasBackendConnection,
  getStoreMedicines,
  getStoreMedicineById,
  createMedicine as adminCreateMedicine,
  updateMedicine as adminUpdateMedicine,
  deleteMedicine as adminDeleteMedicine,
} from "./api";
import medicinesData from "../data/medicinesData";

export function initMedicines() {
  return medicinesData;
}

export async function fetchAllMedicines(params = {}) {
  if (!hasBackendConnection()) {
    return medicinesData;
  }
  const data = await getStoreMedicines(params);
  return Array.isArray(data) ? data : [];
}

export async function fetchMedicineById(id) {
  if (!hasBackendConnection()) {
    return medicinesData.find((m) => String(m.id) === String(id)) || null;
  }
  return await getStoreMedicineById(id);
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
