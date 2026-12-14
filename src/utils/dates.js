// Date helpers for order timelines & delivery estimates

export function todayString() {
  return new Date().toISOString().split("T")[0];
}

export function addDays(dateStr, days) {
  const date = new Date(dateStr || todayString());
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

export function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}
