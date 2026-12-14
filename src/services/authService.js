import {
  hasBackendConnection,
  registerApi,
  loginApi,
  logoutApi,
  getCurrentUserProfile
} from "./api";

// Exclusive Sole Administrator Account
export const PRIMARY_ADMIN_EMAIL = "anupojumeghana07@gmail.com";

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

export async function registerUser({ name, email, password }) {
  if (!hasBackendConnection()) {
    throw new Error("Database API server is not configured (set VITE_API_URL or run 'npm run server' locally).");
  }
  try {
    const data = await registerApi({ name: name.trim(), email: email.trim(), password });
    return data.user;
  } catch (err) {
    throw new Error(extractErrorMessage(err, "Registration failed."), { cause: err });
  }
}

export async function loginUser(email, password) {
  if (!hasBackendConnection()) {
    throw new Error("Database API server is not configured (set VITE_API_URL or run 'npm run server' locally).");
  }
  try {
    const data = await loginApi(email.trim(), password);
    return persistSession(data.access_token, data.user);
  } catch (err) {
    const status = err.response?.status;
    if (status === 401 || status === 403) {
      return null;
    }
    throw new Error(extractErrorMessage(err, "Unable to connect to db.json server."), { cause: err });
  }
}

export async function verifyActiveSession() {
  const token = localStorage.getItem("pharma_access_token");
  if (!token) {
    return null;
  }
  if (!hasBackendConnection()) {
    return getStoredUser();
  }
  try {
    const profile = await getCurrentUserProfile();
    return persistSession(token, profile);
  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 404) {
      clearSession();
      return null;
    }
    return getStoredUser();
  }
}

export async function logoutUser() {
  const token = localStorage.getItem("pharma_access_token");
  clearSession();
  if (token && hasBackendConnection()) {
    try {
      await logoutApi();
    } catch {
      // Ignore post-clear logout API failure
    }
  }
}
