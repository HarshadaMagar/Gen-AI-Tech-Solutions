const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
let csrfToken = "";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  const method = options.method || "GET";
  const headers = { Accept: "application/json", ...options.headers };
  let body = options.body;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData && typeof body !== "string") {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && csrfToken) {
    headers["X-CSRF-TOKEN"] = csrfToken;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    body,
    credentials: "include",
  });
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson
    ? await response.json()
    : { error: await response.text() };

  if (!response.ok) {
    const rawError = typeof payload.error === "string" ? payload.error.trim() : "";
    const message =
      rawError && !rawError.startsWith("<")
        ? rawError
        : response.status >= 500
          ? "Unable to reach the backend server. Make sure the Flask API is running (python backend/run.py)."
          : "The request could not be completed.";
    throw new ApiError(message, response.status);
  }
  if (payload.csrfToken) csrfToken = payload.csrfToken;
  return payload;
}

export const api = {
  health: () => apiRequest("/health"),
  materials: (search = "", signal) => {
    const query = search.trim()
      ? `?q=${encodeURIComponent(search.trim())}`
      : "";
    return apiRequest(`/materials${query}`, { signal });
  },
  material: (slug) => apiRequest(`/materials/${encodeURIComponent(slug)}`),
  register: (details) =>
    apiRequest("/auth/register", { method: "POST", body: details }),
  login: (details) => apiRequest("/auth/login", { method: "POST", body: details }),
  me: () => apiRequest("/auth/me"),
  logout: () => apiRequest("/auth/logout", { method: "POST" }),
  cart: () => apiRequest("/cart"),
  addCartItem: (materialId, quantity = 1) =>
    apiRequest("/cart/items", {
      method: "POST",
      body: { materialId, quantity },
    }),
  updateCartItem: (materialId, quantity) =>
    apiRequest(`/cart/items/${encodeURIComponent(materialId)}`, {
      method: "PATCH",
      body: { quantity },
    }),
  removeCartItem: (materialId) =>
    apiRequest(`/cart/items/${encodeURIComponent(materialId)}`, {
      method: "DELETE",
    }),
  createOrder: () => apiRequest("/orders", { method: "POST", body: {} }),
  verifyOrder: (id, payment) =>
    apiRequest(`/orders/${encodeURIComponent(id)}/verify`, {
      method: "POST",
      body: payment,
    }),
  orders: () => apiRequest("/orders"),
  contact: (details) =>
    apiRequest("/contact", { method: "POST", body: details }),
  adminOverview: () => apiRequest("/admin/overview"),
  createMaterial: (formData) =>
    apiRequest("/admin/materials", { method: "POST", body: formData }),
  updateMaterial: (slug, updates) =>
    apiRequest(`/admin/materials/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      body: updates,
    }),
  archiveMaterial: (slug) =>
    apiRequest(`/admin/materials/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    }),
  updateUserRole: (userId, role) =>
    apiRequest(`/admin/users/${userId}/role`, {
      method: "PATCH",
      body: { role },
    }),
};

export async function downloadMaterial(slug) {
  const response = await fetch(
    `${API_BASE_URL}/materials/${encodeURIComponent(slug)}/download`,
    { credentials: "include" },
  );
  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : { error: "The PDF download failed." };
    throw new ApiError(payload.error || "The PDF download failed.", response.status);
  }
  const file = await response.blob();
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
