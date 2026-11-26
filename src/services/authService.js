import api from "./api";

const USERS_STORAGE_KEY = "pharma_users";

const DEFAULT_USERS = [
  {
    id: "1",
    name: "Pharmacy Admin",
    email: "admin@pharma.com",
    password: "admin123",
    role: "admin"
  },
  {
    id: "2",
    name: "Customer",
    email: "user@pharma.com",
    password: "user123",
    role: "user"
  },
  {
    id: "3",
    name: "Megha",
    email: "anupojumeghana07@gmail.com",
    password: "Megha@123",
    role: "user"
  },
  {
    id: "4",
    name: "Teja",
    email: "teja@gmail.com",
    password: "admin123",
    role: "admin"
  }
];

// Initialize users storage
export function initUsers() {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return parsed;
  } catch {
    return DEFAULT_USERS;
  }
}

// Register user
export async function registerUser({ name, email, password }) {
  const users = initUsers();
  const cleanEmail = email.trim().toLowerCase();

  const exists = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (exists) {
    throw new Error("This email is already registered. Please log in.");
  }

  const role = cleanEmail.includes("admin") ? "admin" : "user";
  const newUser = {
    id: String(Date.now()),
    name: name.trim(),
    email: cleanEmail,
    password: password,
    role: role
  };

  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  // Also attempt API save in background if backend is reachable
  try {
    await api.post("/users", newUser, { timeout: 3000 });
  } catch (err) {
    console.warn("Backend offline; registered user locally in browser storage:", err.message);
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
    return localMatch;
  }

  // 2. Try online API check if backend is reachable
  try {
    const res = await api.get(
      `/users?email=${encodeURIComponent(cleanEmail)}&password=${encodeURIComponent(password)}`,
      { timeout: 3000 }
    );
    if (res.data && res.data.length > 0) {
      const apiUser = res.data[0];
      // Save locally
      users.push(apiUser);
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
      return apiUser;
    }
  } catch (err) {
    console.warn("Backend API check failed:", err.message);
  }

  return null;
}
