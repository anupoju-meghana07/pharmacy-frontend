import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").trim();

// True when a backend URL is explicitly configured (e.g. Render) or running in local Vite dev (proxied to 127.0.0.1:8000)
export const hasBackendConnection = () => Boolean(API_BASE_URL) || import.meta.env.DEV;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach JWT Bearer Token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("pharma_access_token");
    if (token && token !== "offline-demo-token") {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Guard against HTML SPA fallbacks and clear stale tokens on 401
api.interceptors.response.use(
  (response) => {
    const contentType = response.headers?.["content-type"] || "";
    if (
      typeof response.data === "string" &&
      (contentType.includes("text/html") || response.data.trimStart().startsWith("<"))
    ) {
      return Promise.reject(new Error("Backend API returned HTML instead of JSON. Configure VITE_API_URL."));
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      const hadToken = !!localStorage.getItem("pharma_access_token");
      localStorage.removeItem("pharma_access_token");
      localStorage.removeItem("user");
      localStorage.removeItem("userRole");
      localStorage.removeItem("isAdmin");
      localStorage.removeItem("isLoggedIn");
      if (hadToken) {
        window.dispatchEvent(new Event("authChange"));
        if (window.location.pathname.startsWith("/admin")) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// --- AUTH APIS ---
export const registerApi = async (data) => {
  const res = await api.post("/api/auth/register", data);
  return res.data;
};

export const loginApi = async (email, password) => {
  const res = await api.post("/api/auth/login", { email, password });
  return res.data;
};

export const logoutApi = async () => {
  try {
    if (localStorage.getItem("pharma_access_token")) {
      await api.post("/api/auth/logout");
    }
  } catch {
    // Ignore if token expired
  }
};

export const getCurrentUserProfile = async () => {
  const res = await api.get("/api/auth/me");
  return res.data;
};

// --- SYSTEM HEALTH ---
export const checkBackendHealth = async () => {
  const res = await api.get("/api/health");
  return res.data;
};

// --- PUBLIC STOREFRONT APIS ---
export const getStoreMedicines = async (params = {}) => {
  const res = await api.get("/api/store/medicines", { params });
  return res.data;
};

export const getStoreMedicineById = async (id) => {
  const res = await api.get(`/api/store/medicines/${id}`);
  return res.data;
};

export const getFavoritesApi = async () => {
  const res = await api.get("/api/store/favorites");
  return res.data;
};

export const addFavoriteApi = async (medicineId) => {
  const res = await api.post(`/api/store/favorites/${medicineId}`);
  return res.data;
};

export const removeFavoriteApi = async (medicineId) => {
  const res = await api.delete(`/api/store/favorites/${medicineId}`);
  return res.data;
};

export const getWishlistApi = async () => {
  const res = await api.get("/api/store/wishlist");
  return res.data;
};

export const addWishlistApi = async (medicineId) => {
  const res = await api.post(`/api/store/wishlist/${medicineId}`);
  return res.data;
};

export const removeWishlistApi = async (medicineId) => {
  const res = await api.delete(`/api/store/wishlist/${medicineId}`);
  return res.data;
};

export const placeOnlineOrderApi = async (payload) => {
  const res = await api.post("/api/store/orders", payload);
  return res.data;
};

export const getMyOrdersApi = async () => {
  const res = await api.get("/api/store/orders");
  return res.data;
};

export const getOrderReceiptApi = async (orderId) => {
  const res = await api.get(`/api/store/orders/${orderId}`);
  return res.data;
};

// --- ADMIN CATEGORIES APIS ---
export const getCategories = async (params = {}) => {
  const res = await api.get("/api/categories", { params });
  return res.data;
};

export const createCategory = async (data) => {
  const res = await api.post("/api/categories", data);
  return res.data;
};

export const updateCategory = async (id, data) => {
  const res = await api.put(`/api/categories/${id}`, data);
  return res.data;
};

export const deleteCategory = async (id) => {
  const res = await api.delete(`/api/categories/${id}`);
  return res.data;
};

// --- ADMIN SUPPLIERS APIS ---
export const getSuppliers = async (params = {}) => {
  const res = await api.get("/api/suppliers", { params });
  return res.data;
};

export const createSupplier = async (data) => {
  const res = await api.post("/api/suppliers", data);
  return res.data;
};

export const updateSupplier = async (id, data) => {
  const res = await api.put(`/api/suppliers/${id}`, data);
  return res.data;
};

export const deleteSupplier = async (id) => {
  const res = await api.delete(`/api/suppliers/${id}`);
  return res.data;
};

export const getSupplierPerformance = async (id) => {
  const res = await api.get(`/api/suppliers/${id}/performance`);
  return res.data;
};

// --- ADMIN MEDICINES APIS ---
export const getMedicines = async (params = {}) => {
  const res = await api.get("/api/medicines", { params });
  return res.data;
};

export const getMedicineById = async (id) => {
  const res = await api.get(`/api/medicines/${id}`);
  return res.data;
};

export const createMedicine = async (data) => {
  const res = await api.post("/api/medicines", data);
  return res.data;
};

export const updateMedicine = async (id, data) => {
  const res = await api.put(`/api/medicines/${id}`, data);
  return res.data;
};

export const deleteMedicine = async (id) => {
  const res = await api.delete(`/api/medicines/${id}`);
  return res.data;
};

// --- ADMIN BATCHES APIS ---
export const getBatches = async (params = {}) => {
  const res = await api.get("/api/batches", { params });
  return res.data;
};

export const getFefoBatches = async (medicineId) => {
  const res = await api.get(`/api/batches/fefo/${medicineId}`);
  return res.data;
};

export const createBatch = async (data) => {
  const res = await api.post("/api/batches", data);
  return res.data;
};

export const updateBatch = async (id, data) => {
  const res = await api.put(`/api/batches/${id}`, data);
  return res.data;
};

// --- ADMIN PURCHASES APIS ---
export const getPurchases = async (params = {}) => {
  const res = await api.get("/api/purchases", { params });
  return res.data;
};

export const getPurchaseById = async (id) => {
  const res = await api.get(`/api/purchases/${id}`);
  return res.data;
};

export const createPurchase = async (data) => {
  const res = await api.post("/api/purchases", data);
  return res.data;
};

// --- ADMIN SALES / POS APIS ---
export const getSales = async (params = {}) => {
  const res = await api.get("/api/sales", { params });
  return res.data;
};

export const getSaleById = async (id) => {
  const res = await api.get(`/api/sales/${id}`);
  return res.data;
};

export const createSale = async (data) => {
  const res = await api.post("/api/sales", data);
  return res.data;
};

// --- ADMIN INVENTORY & MOVEMENTS APIS ---
export const getInventorySummary = async () => {
  const res = await api.get("/api/inventory/summary");
  return res.data;
};

export const getStockMovements = async (params = {}) => {
  const res = await api.get("/api/inventory/movements", { params });
  return res.data;
};

// --- ADMIN ALERTS APIS ---
export const getAlerts = async (params = {}) => {
  const res = await api.get("/api/alerts", { params });
  return res.data;
};

export const getAlertsSummary = async () => {
  const res = await api.get("/api/alerts/summary");
  return res.data;
};

export const scanAlerts = async (nearExpiryDays = 90) => {
  const res = await api.post(`/api/alerts/scan?near_expiry_days=${nearExpiryDays}`);
  return res.data;
};

export const resolveAlert = async (id) => {
  const res = await api.put(`/api/alerts/${id}/resolve`);
  return res.data;
};

// --- ADMIN REPORTS & EXPORTS APIS ---
export const getSalesAnalytics = async (days = 30, startDate = null, endDate = null) => {
  const params = { days };
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  const res = await api.get("/api/reports/sales", { params });
  return res.data;
};

export const getPurchaseAnalytics = async (days = 30, startDate = null, endDate = null) => {
  const params = { days };
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  const res = await api.get("/api/reports/purchases", { params });
  return res.data;
};

export const getSuppliersReport = async () => {
  const res = await api.get("/api/reports/suppliers");
  return res.data;
};

export const getMedicineVelocity = async (limit = 10) => {
  const res = await api.get(`/api/reports/movement-velocity?limit=${limit}`);
  return res.data;
};

export const downloadSalesCsv = async (startDate, endDate) => {
  const params = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  const res = await api.get("/api/reports/export/sales-csv", { params, responseType: "blob" });
  return res.data;
};

export const downloadInventoryCsv = async () => {
  const res = await api.get("/api/reports/export/inventory-csv", { responseType: "blob" });
  return res.data;
};

export const downloadPurchasesCsv = async (startDate, endDate) => {
  const params = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  const res = await api.get("/api/reports/export/purchases-csv", { params, responseType: "blob" });
  return res.data;
};

export const downloadSuppliersCsv = async () => {
  const res = await api.get("/api/reports/export/suppliers-csv", { responseType: "blob" });
  return res.data;
};

// --- ADMIN USERS APIS ---
export const getUsers = async (params = {}) => {
  const res = await api.get("/api/users", { params });
  return res.data;
};

export const createUser = async (data) => {
  const res = await api.post("/api/users", data);
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await api.put(`/api/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await api.delete(`/api/users/${id}`);
  return res.data;
};

export default api;
