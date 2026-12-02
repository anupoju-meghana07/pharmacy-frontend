import {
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
  return await getStoreMedicines(params);
}

export async function fetchMedicineById(id) {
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
