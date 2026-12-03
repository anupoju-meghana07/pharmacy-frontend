import {
  hasBackendConnection,
  registerApi,
  loginApi,
  logoutApi,
  getCurrentUserProfile
} from "./api";

// Exclusive Sole Administrator Account
export const PRIMARY_ADMIN_EMAIL = "anupojumeghana07@gmail.com";
const LOCAL_USERS_KEY = "pharma_local_users";

function getLocalUsers() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function isAuthorizedAdmin(email, userObj = null) {
  if (!email) return false;
  const emailMatches = email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
  if (!emailMatches) return false;
  if (userObj && userObj.role) {
    return userObj.role === "admin" || userObj.is_authorized_admin === true;
  }
  return true;
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export function persistSession(token, userOut) {
  const isAdmin =
    userOut?.role === "admin" &&
    isAuthorizedAdmin(userOut?.email, userOut);

  const normalizedUser = {
    ...userOut,
    name: userOut.full_name || userOut.name,
    role: isAdmin ? "admin" : "customer",
  };

  if (token) {
    localStorage.setItem("pharma_access_token", token);
  }
  localStorage.setItem("user", JSON.stringify(normalizedUser));
  localStorage.setItem("userRole", normalizedUser.role);
  localStorage.setItem("isAdmin", isAdmin ? "true" : "false");
  localStorage.setItem("isLoggedIn", "true");
  window.dispatchEvent(new Event("authChange"));
  return normalizedUser;
}

export function clearSession() {
  localStorage.removeItem("pharma_access_token");
  localStorage.removeItem("user");
  localStorage.removeItem("userRole");
  localStorage.removeItem("isAdmin");
  localStorage.removeItem("isLoggedIn");
  window.dispatchEvent(new Event("authChange"));
}

function extractErrorMessage(err, fallback) {
  const detail = err.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d?.msg || JSON.stringify(d)).join(", ") || fallback;
  }
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  return err.message || fallback;
}

function registerLocalCustomer({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail === "user@pharma.com") {
    throw new Error("Demo account already exists. Please use Log In.");
  }
  const users = getLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error("An account with this email already exists.");
  }
  const newUser = {
    id: `local-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    password,
    role: "customer",
  };
  users.push(newUser);
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  return { id: newUser.id, name: newUser.name, email: newUser.email, role: "customer" };
}

function loginLocalCustomer(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    throw new Error("Admin Panel requires the live FastAPI backend (set VITE_API_URL). Use Demo Customer for storefront preview.");
  }
  if (cleanEmail === "user@pharma.com" && password === "user123") {
    return persistSession("offline-demo-token", {
      id: "demo-customer",
      name: "Demo Customer",
      email: "user@pharma.com",
      role: "customer",
    });
  }
  const users = getLocalUsers();
  const match = users.find((u) => u.email.toLowerCase() === cleanEmail && u.password === password);
  if (!match) {
    return null;
  }
  return persistSession("offline-demo-token", {
    id: match.id,
    name: match.name,
    email: match.email,
    role: "customer",
  });
}

export async function registerUser({ name, email, password }) {
  if (!hasBackendConnection()) {
    return registerLocalCustomer({ name, email, password });
  }
  try {
    const data = await registerApi({ name: name.trim(), email: email.trim(), password });
    return data.user;
  } catch (err) {
    if (!err.response) {
      return registerLocalCustomer({ name, email, password });
    }
    throw new Error(extractErrorMessage(err, "Registration failed."), { cause: err });
  }
}

export async function loginUser(email, password) {
  if (!hasBackendConnection()) {
    return loginLocalCustomer(email, password);
  }
  try {
    const data = await loginApi(email.trim(), password);
    return persistSession(data.access_token, data.user);
  } catch (err) {
    const status = err.response?.status;
    if (status === 401 || status === 403) {
      return null;
    }
    if (!err.response) {
      return loginLocalCustomer(email, password);
    }
    throw new Error(extractErrorMessage(err, "Unable to connect to authentication server."), { cause: err });
  }
}

export async function verifyActiveSession() {
  const token = localStorage.getItem("pharma_access_token");
  if (!token) {
    return null;
  }
  if (token === "offline-demo-token" || !hasBackendConnection()) {
    return getStoredUser();
  }
  try {
    const profile = await getCurrentUserProfile();
    return persistSession(token, profile);
  } catch {
    clearSession();
    return null;
  }
}

export async function logoutUser() {
  const token = localStorage.getItem("pharma_access_token");
  clearSession();
  if (token && token !== "offline-demo-token" && hasBackendConnection()) {
    try {
      await logoutApi();
    } catch {
      // Ignore post-clear logout API failure
    }
  }
}
