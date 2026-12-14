// Small helper functions for the logged-in user (stored in localStorage)

export const PRIMARY_ADMIN_EMAIL = "anupojumeghana07@gmail.com";

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function removeUser() {
  localStorage.removeItem("user");
}

// true only when the logged-in user is Meghana (admin role)
export function isAdmin() {
  const user = getUser();
  return (
    user?.role === "admin" &&
    user?.email?.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
  );
}
