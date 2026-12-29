const BASE = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api")
  : "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message || `Request failed: ${res.status}`);
    err.status = res.status;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Auth
  login: (username, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),

  // Categories
  getCategories: () => request("/categories"),
  createCategory: (data) =>
    request("/categories", { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id, data) =>
    request(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: "DELETE" }),

  // Food items
  getFoodItems: () => request("/food-items"),
  createFoodItem: (data) =>
    request("/food-items", { method: "POST", body: JSON.stringify(data) }),
  updateFoodItem: (id, data) =>
    request(`/food-items/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteFoodItem: (id) => request(`/food-items/${id}`, { method: "DELETE" }),

  // Orders
  getOrders: () => request("/orders"),
  createOrder: (data) =>
    request("/orders", { method: "POST", body: JSON.stringify(data) }),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  closeTableBill: (table) =>
    request(`/orders/bill/${encodeURIComponent(table)}`, { method: "POST" }),

  // Bills and reports
  createBill: (data) =>
    request("/bills", { method: "POST", body: JSON.stringify(data) }),
  getBillReport: (period) => request(`/bills/report?period=${period}`),

  // Old report (kept for reference)
  getReportSummary: () => request("/reports/summary"),
};