import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_BASE_URL = "https://b2b-order-backend-ippz.onrender.com";

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = await AsyncStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || `요청 실패 (${resp.status})`);
  }
  return data;
}

export const api = {
  signup: (payload) => request("/auth/partners/signup", { method: "POST", body: payload, auth: false }),
  login: (payload) => request("/auth/partners/login", { method: "POST", body: payload, auth: false }),
  getProducts: () => request("/api/products"),
  submitOrder: (items) => request("/api/orders", { method: "POST", body: { items } }),
  getMyOrders: () => request("/api/orders"),
};
