import api from "./api";

const USERS_STORAGE_KEY = "pharma_users";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
   window.location.hostname === "127.0.0.1");

// Dedicated Administrator Accounts
export const PRIMARY_ADMIN_EMAIL = "anupojumeghana07@gmail.com";
export const FALLBACK_ADMIN_EMAIL = "admin@pharma.com";

// Check if an email has authorized Administrator privileges
export function isAuthorizedAdmin(email) {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return (
    clean === PRIMARY_ADMIN_EMAIL.toLowerCase() ||
    clean === FALLBACK_ADMIN_EMAIL.toLowerCase()
  );
}

const DEFAULT_USERS = [
  {
    id: "1",
    name: "Meghana (Admin)",
    email: PRIMARY_ADMIN_EMAIL,
    password: "Megha@123",
    role: "admin"
  },
  {
    id: "2",
    name: "Pharmacy Admin",
    email: FALLBACK_ADMIN_EMAIL,
    password: "admin123",
    role: "admin"
  },
  {
    id: "3",
    name: "Demo Customer",
    email: "user@pharma.com",
    password: "user123",
    role: "user"
  }
];

// Initialize users storage and enforce admin authority
export function initUsers() {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    let usersList = stored ? JSON.parse(stored) : null;

    if (!Array.isArray(usersList) || usersList.length === 0) {
      usersList = DEFAULT_USERS;
    } else {
      // Ensure Meghana is in the list as admin
      const meghaExists = usersList.find(
        (u) => u.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
      );
      if (!meghaExists) {
        usersList.push(DEFAULT_USERS[0]);
      }

      // Sanitize all users: ONLY authorized admin emails receive role "admin", everyone else is strictly "user"
      usersList = usersList.map((u) => ({
        ...u,
        role: isAuthorizedAdmin(u.email) ? "admin" : "user"
      }));
    }

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));

    // Also sanitize current active session if not authorized admin
    try {
      const currentUser = JSON.parse(localStorage.getItem("user") || "null");
      if (currentUser) {
        const isAdmin = isAuthorizedAdmin(currentUser.email);
        localStorage.setItem("userRole", isAdmin ? "admin" : "user");
        localStorage.setItem("isAdmin", isAdmin ? "true" : "false");
      }
    } catch {
      // ignore
    }

    return usersList;
  } catch {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
}

// Register user
// Note: ONLY Meghana (anupojumeghana07@gmail.com / admin@pharma.com) receives the admin role.
// Any other registration (multiple customers) is strictly registered as a customer/user.
export async function registerUser({ name, email, password }) {
  const users = initUsers();
  const cleanEmail = email.trim().toLowerCase();

  const exists = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (exists) {
    throw new Error("This email is already registered. Please log in.");
  }

  const role = isAuthorizedAdmin(cleanEmail) ? "admin" : "user";
  const newUser = {
    id: String(Date.now()),
    name: name.trim(),
    email: cleanEmail,
    password: password,
    role: role
  };

  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  // Also attempt API save in background if running locally with backend
  if (isLocalhost) {
    try {
      await api.post("/users", newUser, { timeout: 2000 });
    } catch (err) {
      console.warn("Backend offline; registered user locally in browser storage:", err.message);
    }
  }

  return newUser;
}

// Login user
export async function loginUser(email, password) {
  const users = initUsers();
  const cleanEmail = email.trim().toLowerCase();

  // 1. Direct check in local users store
  const localMatch = users.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password === password
  );

  if (localMatch) {
    const role = isAuthorizedAdmin(localMatch.email) ? "admin" : "user";
    return {
      ...localMatch,
      role: role
    };
  }

  // 2. Try online API check if running locally with backend
  if (isLocalhost) {
    try {
      const res = await api.get(
        `/users?email=${encodeURIComponent(cleanEmail)}&password=${encodeURIComponent(password)}`,
        { timeout: 2000 }
      );
      if (res.data && res.data.length > 0) {
        const apiUser = res.data[0];
        const role = isAuthorizedAdmin(apiUser.email) ? "admin" : "user";
        const sanitizedUser = { ...apiUser, role: role };
        // Save locally
        users.push(sanitizedUser);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        return sanitizedUser;
      }
    } catch (err) {
      console.warn("Backend API check failed:", err.message);
    }
  }

  return null;
}
