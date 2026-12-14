import axios from "axios";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const isRenderHost =
  typeof window !== "undefined" &&
  window.location.hostname.endsWith(".onrender.com");

const ENV_API_URL = (import.meta.env.VITE_API_URL || "").trim();
const API_BASE_URL =
  ENV_API_URL ||
  (isLocalhost ? "http://localhost:3000" : isRenderHost ? "/api" : "");

export const hasBackendConnection = () => Boolean(API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach Bearer token when present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("pharma_access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Guard against HTML SPA fallbacks on missing API hosts
api.interceptors.response.use(
  (response) => {
    const contentType = response.headers?.["content-type"] || "";
    if (
      typeof response.data === "string" &&
      (contentType.includes("text/html") || response.data.trimStart().startsWith("<"))
    ) {
      return Promise.reject(new Error("API server returned HTML instead of JSON. Start json-server (`npm run server`) or set VITE_API_URL."));
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export function getActiveUserScope() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.id ? String(user.id) : "guest";
  } catch {
    return "guest";
  }
}

function makeConnectionError(err, fallback) {
  if (!err.response) {
    return new Error("Cannot connect to db.json server (http://localhost:3000). Please run 'npm run server'.", { cause: err });
  }
  const detail = err.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return new Error(detail, { cause: err });
  }
  return new Error(err.message || fallback, { cause: err });
}

// ============================================================================
// AUTH APIS (db.json -> /users)
// ============================================================================

export const registerApi = async ({ name, email, password }) => {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const existingRes = await api.get("/users", { params: { email: cleanEmail } });
    const existing = Array.isArray(existingRes.data)
      ? existingRes.data.find((u) => (u.email || "").trim().toLowerCase() === cleanEmail)
      : null;

    if (existing) {
      const err = new Error("This email is already registered. Please log in.");
      err.response = { status: 400, data: { detail: "This email is already registered. Please log in." } };
      throw err;
    }

    const role = cleanEmail === "anupojumeghana07@gmail.com" ? "admin" : "customer";
    const newUser = {
      id: String(Date.now()),
      username: cleanEmail.split("@")[0],
      name: name.trim(),
      full_name: name.trim(),
      email: cleanEmail,
      password,
      role,
      is_active: true,
    };

    const res = await api.post("/users", newUser);
    return { user: res.data };
  } catch (err) {
    if (err.response) throw err;
    throw makeConnectionError(err, "Registration failed.");
  }
};

export const loginApi = async (email, password) => {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const res = await api.get("/users");
    const list = Array.isArray(res.data) ? res.data : [];
    const matched = list.find(
      (u) =>
        (u.email || "").trim().toLowerCase() === cleanEmail &&
        u.password === password &&
        u.is_active !== false
    );

    if (!matched) {
      const err = new Error("Invalid email or password.");
      err.response = { status: 401, data: { detail: "Invalid email or password." } };
      throw err;
    }

    const normalizedUser = {
      ...matched,
      role: cleanEmail === "anupojumeghana07@gmail.com" ? "admin" : matched.role || "customer",
    };

    return {
      access_token: `db-json-token-${matched.id}`,
      user: normalizedUser,
    };
  } catch (err) {
    if (err.response) throw err;
    throw makeConnectionError(err, "Unable to connect to db.json server.");
  }
};

export const logoutApi = async () => {
  return { ok: true };
};

export const getCurrentUserProfile = async () => {
  const stored = JSON.parse(localStorage.getItem("user") || "null");
  if (!stored?.id) {
    const err = new Error("Not authenticated");
    err.response = { status: 401 };
    throw err;
  }
  const res = await api.get(`/users/${stored.id}`);
  return res.data;
};

export const checkBackendHealth = async () => {
  const res = await api.get("/medicines");
  return { status: "ok", count: Array.isArray(res.data) ? res.data.length : 0 };
};

// ============================================================================
// PUBLIC STOREFRONT MEDICINES APIS (db.json -> /medicines)
// ============================================================================

export const getStoreMedicines = async (params = {}) => {
  const res = await api.get("/medicines", { params });
  return Array.isArray(res.data) ? res.data.filter((m) => m.is_active !== false) : [];
};

export const getStoreMedicineById = async (id) => {
  const res = await api.get(`/medicines/${id}`);
  return res.data;
};

// ============================================================================
// FAVORITES APIS (db.json -> /favorites)
// ============================================================================

export const getFavoritesApi = async () => {
  const scope = getActiveUserScope();
  const res = await api.get("/favorites", { params: { userId: scope } });
  return Array.isArray(res.data) ? res.data : [];
};

export const addFavoriteApi = async (medicineOrId) => {
  const scope = getActiveUserScope();
  let med = medicineOrId;
  if (typeof medicineOrId !== "object" || !medicineOrId) {
    med = await getStoreMedicineById(medicineOrId);
  }
  const medicineId = String(med.medicineId || med.id);
  const current = await getFavoritesApi();
  if (!current.some((item) => String(item.medicineId || item.id) === medicineId)) {
    const record = {
      ...med,
      id: `${scope}_${medicineId}`,
      medicineId,
      userId: scope,
    };
    await api.post("/favorites", record);
  }
  return await getFavoritesApi();
};

export const removeFavoriteApi = async (medicineId) => {
  const scope = getActiveUserScope();
  const targetMedId = String(medicineId);
  const current = await getFavoritesApi();
  const match = current.find(
    (item) => String(item.medicineId || item.id) === targetMedId || String(item.id) === targetMedId
  );
  if (match) {
    await api.delete(`/favorites/${match.id}`);
  } else {
    try {
      await api.delete(`/favorites/${scope}_${targetMedId}`);
    } catch {
      // ignore if absent
    }
  }
  return await getFavoritesApi();
};

// ============================================================================
// WISHLIST APIS (db.json -> /wishlist)
// ============================================================================

export const getWishlistApi = async () => {
  const scope = getActiveUserScope();
  const res = await api.get("/wishlist", { params: { userId: scope } });
  return Array.isArray(res.data) ? res.data : [];
};

export const addWishlistApi = async (medicineOrId) => {
  const scope = getActiveUserScope();
  let med = medicineOrId;
  if (typeof medicineOrId !== "object" || !medicineOrId) {
    med = await getStoreMedicineById(medicineOrId);
  }
  const medicineId = String(med.medicineId || med.id);
  const current = await getWishlistApi();
  if (!current.some((item) => String(item.medicineId || item.id) === medicineId)) {
    const record = {
      ...med,
      id: `${scope}_${medicineId}`,
      medicineId,
      userId: scope,
    };
    await api.post("/wishlist", record);
  }
  return await getWishlistApi();
};

export const removeWishlistApi = async (medicineId) => {
  const scope = getActiveUserScope();
  const targetMedId = String(medicineId);
  const current = await getWishlistApi();
  const match = current.find(
    (item) => String(item.medicineId || item.id) === targetMedId || String(item.id) === targetMedId
  );
  if (match) {
    await api.delete(`/wishlist/${match.id}`);
  } else {
    try {
      await api.delete(`/wishlist/${scope}_${targetMedId}`);
    } catch {
      // ignore if absent
    }
  }
  return await getWishlistApi();
};

// ============================================================================
// CART APIS (db.json -> /cart)
// ============================================================================

export const getCartApi = async () => {
  const scope = getActiveUserScope();
  const res = await api.get("/cart", { params: { userId: scope } });
  return Array.isArray(res.data) ? res.data : [];
};

export const addToCartApi = async (medicine, quantity = 1) => {
  const scope = getActiveUserScope();
  const medicineId = String(medicine.medicineId || medicine.id);
  const current = await getCartApi();
  const existing = current.find((item) => String(item.medicineId || item.id) === medicineId);

  if (existing) {
    const nextQty = (Number(existing.quantity) || 1) + Number(quantity || 1);
    await api.patch(`/cart/${existing.id}`, { quantity: nextQty });
  } else {
    const record = {
      id: `${scope}_${medicineId}`,
      medicineId,
      userId: scope,
      name: medicine.name,
      brand: medicine.brand,
      category: medicine.category,
      image: medicine.image,
      price: Number(medicine.price) || 0,
      stock: Number(medicine.stock ?? 50),
      quantity: Number(quantity) > 0 ? Number(quantity) : 1,
    };
    await api.post("/cart", record);
  }
  return await getCartApi();
};

export const updateCartQtyApi = async (medicineId, quantity) => {
  const targetMedId = String(medicineId);
  const current = await getCartApi();
  const existing = current.find(
    (item) => String(item.medicineId || item.id) === targetMedId || String(item.id) === targetMedId
  );
  if (existing) {
    if (quantity <= 0) {
      await api.delete(`/cart/${existing.id}`);
    } else {
      await api.patch(`/cart/${existing.id}`, { quantity: Number(quantity) });
    }
  }
  return await getCartApi();
};

export const removeFromCartApi = async (medicineId) => {
  const targetMedId = String(medicineId);
  const current = await getCartApi();
  const existing = current.find(
    (item) => String(item.medicineId || item.id) === targetMedId || String(item.id) === targetMedId
  );
  if (existing) {
    await api.delete(`/cart/${existing.id}`);
  }
  return await getCartApi();
};

export const clearCartApi = async () => {
  const current = await getCartApi();
  await Promise.all(current.map((item) => api.delete(`/cart/${item.id}`)));
  return [];
};

// ============================================================================
// ORDERS APIS (db.json -> /orders)
// ============================================================================

export const placeOnlineOrderApi = async (payload) => {
  const scope = getActiveUserScope();
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const orderId = `PH-${Math.floor(100000000 + Math.random() * 900000000)}`;
  const now = new Date();
  const delivery = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  // Resolve full medicine items from db.json and decrement stock
  const medRes = await api.get("/medicines");
  const allMeds = Array.isArray(medRes.data) ? medRes.data : [];

  const resolvedItems = [];
  for (const item of payload.items || []) {
    const medId = String(item.medicine_id || item.id);
    const med = allMeds.find((m) => String(m.id) === medId);
    const qty = Number(item.quantity || 1);
    const unitPrice = Number(med?.price ?? item.price ?? 0);

    if (med) {
      const nextStock = Math.max(0, Number(med.stock ?? 0) - qty);
      await api.patch(`/medicines/${med.id}`, {
        stock: nextStock,
        total_stock: nextStock,
        total_available_stock: nextStock,
      });
    }

    resolvedItems.push({
      id: medId,
      medicine_id: medId,
      name: med?.name || item.name || "Medicine",
      brand: med?.brand || item.brand || "",
      image: med?.image || item.image || "",
      price: unitPrice,
      quantity: qty,
      total_price: unitPrice * qty,
    });
  }

  const subtotal =
    payload.subtotal ??
    resolvedItems.reduce((sum, it) => sum + (Number(it.total_price) || 0), 0);
  const couponCode = payload.couponCode ? String(payload.couponCode).trim().toUpperCase() : null;
  const discount =
    payload.discount ?? (couponCode === "PHARMA20" ? Math.round(subtotal * 0.2) : 0);
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping = payload.shipping ?? (discountedSubtotal > 499 || resolvedItems.length === 0 ? 0 : 49);
  const totalAmount = payload.totalAmount ?? discountedSubtotal + shipping;

  const newOrder = {
    id: orderId,
    orderId,
    userId: scope,
    userEmail: storedUser?.email || "",
    orderDate: now.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    createdAt: now.toISOString(),
    estimatedDelivery: delivery.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    status: "Confirmed",
    shippingAddress: payload.shippingAddress,
    paymentMethod: payload.paymentLabel || payload.paymentMethod || "Card",
    couponCode,
    subtotal,
    discount,
    shipping,
    totalAmount,
    items: resolvedItems,
  };

  const res = await api.post("/orders", newOrder);
  return res.data;
};

export const getMyOrdersApi = async () => {
  const scope = getActiveUserScope();
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = storedUser?.role === "admin";
  const res = await api.get("/orders");
  const allOrders = Array.isArray(res.data) ? res.data : [];
  const filtered = isAdmin
    ? allOrders
    : allOrders.filter((o) => String(o.userId) === scope || (storedUser?.email && o.userEmail === storedUser.email));
  return [...filtered].reverse();
};

export const getOrderReceiptApi = async (orderId) => {
  const res = await api.get("/orders", { params: { orderId } });
  if (Array.isArray(res.data) && res.data.length > 0) {
    return res.data[0];
  }
  const byId = await api.get(`/orders/${orderId}`);
  return byId.data;
};

// ============================================================================
// ADMIN CRUD & ANALYTICS APIS (Backed by db.json via json-server)
// ============================================================================

function paginate(items, params = {}) {
  const page = Number(params.page) || 1;
  const pageSize = Number(params.page_size) || 15;
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page,
    page_size: pageSize,
  };
}

export const getCategories = async (params = {}) => {
  const res = await api.get("/categories");
  let list = Array.isArray(res.data) ? res.data : [];
  if (params.is_active !== undefined) list = list.filter((c) => c.is_active !== false);
  return paginate(list, params);
};

export const createCategory = async (data) => {
  const res = await api.post("/categories", { id: Date.now(), is_active: true, ...data });
  return res.data;
};

export const updateCategory = async (id, data) => {
  const res = await api.put(`/categories/${id}`, data);
  return res.data;
};

export const deleteCategory = async (id) => {
  const res = await api.delete(`/categories/${id}`);
  return res.data;
};

export const getSuppliers = async (params = {}) => {
  const res = await api.get("/suppliers");
  let list = Array.isArray(res.data) ? res.data : [];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter((s) => (s.name || "").toLowerCase().includes(q) || (s.contact_person || "").toLowerCase().includes(q));
  }
  return paginate(list, params);
};

export const createSupplier = async (data) => {
  const res = await api.post("/suppliers", { id: Date.now(), is_active: true, ...data });
  return res.data;
};

export const updateSupplier = async (id, data) => {
  const res = await api.patch(`/suppliers/${id}`, data);
  return res.data;
};

export const deleteSupplier = async (id) => {
  const res = await api.delete(`/suppliers/${id}`);
  return res.data;
};

export const getSupplierPerformance = async (id) => {
  const [purchasesRes, batchesRes] = await Promise.all([api.get("/purchases"), api.get("/batches")]);
  const purchases = (purchasesRes.data || []).filter((p) => String(p.supplier_id) === String(id));
  const batches = (batchesRes.data || []).filter((b) => String(b.supplier_id) === String(id));
  return {
    total_purchases: purchases.length,
    total_spend: purchases.reduce((sum, p) => sum + Number(p.total_amount || 0), 0),
    active_batches: batches.length,
  };
};

export const getMedicines = async (params = {}) => {
  const res = await api.get("/medicines");
  let list = Array.isArray(res.data) ? res.data : [];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (m) =>
        (m.name || "").toLowerCase().includes(q) ||
        (m.brand || "").toLowerCase().includes(q) ||
        (m.generic_name || "").toLowerCase().includes(q)
    );
  }
  if (params.category_id) {
    list = list.filter((m) => String(m.category_id) === String(params.category_id));
  }
  if (params.is_low_stock) {
    list = list.filter((m) => Number(m.stock ?? 0) <= Number(m.reorder_threshold ?? 15));
  }
  return paginate(list, params);
};

export const getMedicineById = async (id) => {
  const res = await api.get(`/medicines/${id}`);
  return res.data;
};

export const createMedicine = async (data) => {
  const cats = await api.get("/categories");
  const matchedCat = (cats.data || []).find((c) => String(c.id) === String(data.category_id));
  const price = Number(data.unit_price ?? data.price ?? 50);
  const stock = Number(data.stock ?? data.total_stock ?? 50);
  const payload = {
    ...data,
    id: String(data.id || Date.now()),
    category: data.category || matchedCat?.name || "Pain Relief",
    price,
    unit_price: price,
    image: data.image_url || data.image || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600",
    image_url: data.image_url || data.image || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600",
    dosageForm: data.dosage_form || data.dosageForm || "Tablet",
    dosage_form: data.dosage_form || data.dosageForm || "Tablet",
    stock,
    total_stock: stock,
    total_available_stock: stock,
    is_active: true,
    rating: Number(data.rating || 4.6),
  };
  const res = await api.post("/medicines", payload);
  return res.data;
};

export const updateMedicine = async (id, data) => {
  const price = data.unit_price ?? data.price;
  const payload = {
    ...data,
    ...(price !== undefined ? { price: Number(price), unit_price: Number(price) } : {}),
    ...(data.image_url || data.image ? { image: data.image_url || data.image, image_url: data.image_url || data.image } : {}),
  };
  const res = await api.patch(`/medicines/${id}`, payload);
  return res.data;
};

export const deleteMedicine = async (id) => {
  const res = await api.delete(`/medicines/${id}`);
  return res.data;
};

export const getBatches = async (params = {}) => {
  const res = await api.get("/batches");
  let list = Array.isArray(res.data) ? res.data : [];
  if (params.medicine_id) list = list.filter((b) => String(b.medicine_id) === String(params.medicine_id));
  if (params.status_filter) list = list.filter((b) => b.status === params.status_filter);
  return paginate(list, params);
};

export const getFefoBatches = async (medicineId) => {
  const res = await api.get("/batches", { params: { medicine_id: String(medicineId) } });
  const list = Array.isArray(res.data) ? res.data : [];
  return list
    .filter((b) => Number(b.available_quantity || 0) > 0)
    .sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));
};

export const createBatch = async (data) => {
  const res = await api.post("/batches", { id: Date.now(), status: "available", ...data });
  return res.data;
};

export const updateBatch = async (id, data) => {
  const res = await api.patch(`/batches/${id}`, data);
  return res.data;
};

export const getPurchases = async (params = {}) => {
  const res = await api.get("/purchases");
  const list = Array.isArray(res.data) ? res.data : [];
  return paginate([...list].reverse(), params);
};

export const getPurchaseById = async (id) => {
  const res = await api.get(`/purchases/${id}`);
  return res.data;
};

export const createPurchase = async (data) => {
  const res = await api.post("/purchases", {
    id: Date.now(),
    purchase_date: new Date().toISOString(),
    ...data,
  });
  return res.data;
};

export const getSales = async (params = {}) => {
  const [salesRes, ordersRes] = await Promise.all([api.get("/sales"), api.get("/orders")]);
  const posSales = Array.isArray(salesRes.data) ? salesRes.data : [];
  const onlineOrders = (Array.isArray(ordersRes.data) ? ordersRes.data : []).map((o) => ({
    id: o.id,
    invoice_number: o.orderId,
    customer_name: o.shippingAddress?.fullName || "Online Customer",
    payment_method: o.paymentMethod,
    total_amount: o.totalAmount,
    sale_date: o.createdAt || o.orderDate,
    items: o.items || [],
  }));
  return paginate([...posSales, ...onlineOrders].reverse(), params);
};

export const getSaleById = async (id) => {
  const res = await api.get(`/sales/${id}`);
  return res.data;
};

export const createSale = async (data) => {
  const res = await api.post("/sales", {
    id: Date.now(),
    invoice_number: `INV-${Date.now().toString().slice(-6)}`,
    sale_date: new Date().toISOString(),
    ...data,
  });
  return res.data;
};

export const getInventorySummary = async () => {
  const [medsRes, batchesRes, alertsRes] = await Promise.all([
    api.get("/medicines"),
    api.get("/batches"),
    api.get("/alerts"),
  ]);
  const meds = Array.isArray(medsRes.data) ? medsRes.data : [];
  const batches = Array.isArray(batchesRes.data) ? batchesRes.data : [];
  const alerts = Array.isArray(alertsRes.data) ? alertsRes.data : [];

  const totalUnits = meds.reduce((s, m) => s + Number(m.stock || 0), 0);
  const retailValue = meds.reduce((s, m) => s + Number(m.stock || 0) * Number(m.price || 0), 0);
  const lowStockCount = meds.filter((m) => Number(m.stock || 0) <= Number(m.reorder_threshold || 15)).length;

  return {
    total_medicines: meds.length,
    total_batches: batches.length,
    total_stock_units: totalUnits,
    total_retail_value: retailValue,
    low_stock_count: lowStockCount,
    near_expiry_count: 0,
    expired_count: 0,
    active_alerts_count: alerts.filter((a) => !a.is_resolved).length,
  };
};

export const getStockMovements = async (params = {}) => {
  const res = await api.get("/stockMovements");
  const list = Array.isArray(res.data) ? res.data : [];
  return paginate([...list].reverse(), params);
};

export const getAlerts = async (params = {}) => {
  const res = await api.get("/alerts");
  let list = Array.isArray(res.data) ? res.data : [];
  if (params.is_resolved !== undefined) {
    list = list.filter((a) => Boolean(a.is_resolved) === Boolean(params.is_resolved));
  }
  return paginate(list, params);
};

export const getAlertsSummary = async () => {
  const res = await api.get("/alerts");
  const list = Array.isArray(res.data) ? res.data : [];
  const active = list.filter((a) => !a.is_resolved);
  return {
    total_active: active.length,
    low_stock: active.filter((a) => a.alert_type === "low_stock").length,
    near_expiry: active.filter((a) => a.alert_type === "near_expiry").length,
    expired: active.filter((a) => a.alert_type === "expired").length,
  };
};

export const scanAlerts = async () => {
  return { new_alerts_registered: 0 };
};

export const resolveAlert = async (id) => {
  const res = await api.patch(`/alerts/${id}`, { is_resolved: true });
  return res.data;
};

export const getSalesAnalytics = async () => {
  const res = await api.get("/orders");
  const orders = Array.isArray(res.data) ? res.data : [];
  const totalRevenue = orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
  return {
    total_revenue: totalRevenue,
    total_sales_count: orders.length,
    daily_trend: [],
    payment_breakdown: [],
  };
};

export const getPurchaseAnalytics = async () => {
  const res = await api.get("/purchases");
  const list = Array.isArray(res.data) ? res.data : [];
  return {
    total_spend: list.reduce((s, p) => s + Number(p.total_amount || 0), 0),
    total_purchases: list.length,
    daily_trend: [],
  };
};

export const getSuppliersReport = async () => {
  const res = await api.get("/suppliers");
  return Array.isArray(res.data) ? res.data : [];
};

export const getMedicineVelocity = async (limit = 10) => {
  const res = await api.get("/medicines");
  const meds = Array.isArray(res.data) ? res.data : [];
  return {
    fast_moving: meds.slice(0, limit),
    slow_moving: [],
  };
};

const makeCsvBlob = (rows) => new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });

export const downloadSalesCsv = async () => makeCsvBlob(["OrderID,Date,TotalAmount"]);
export const downloadInventoryCsv = async () => makeCsvBlob(["ID,Name,Brand,Price,Stock"]);
export const downloadPurchasesCsv = async () => makeCsvBlob(["ID,Invoice,Total"]);
export const downloadSuppliersCsv = async () => makeCsvBlob(["ID,Name,Phone,Email"]);

export const getUsers = async (params = {}) => {
  const res = await api.get("/users");
  let list = Array.isArray(res.data) ? res.data : [];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter((u) => (u.email || "").toLowerCase().includes(q) || (u.name || "").toLowerCase().includes(q));
  }
  if (params.role) {
    list = list.filter((u) => u.role === params.role);
  }
  return paginate(list, params);
};

export const createUser = async (data) => {
  const res = await api.post("/users", { id: String(Date.now()), is_active: true, name: data.full_name, ...data });
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await api.patch(`/users/${id}`, { name: data.full_name, ...data });
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};

export default api;
