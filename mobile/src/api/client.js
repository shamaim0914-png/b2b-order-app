import AsyncStorage from "@react-native-async-storage/async-storage";

// 개발 중에는 컴퓨터의 로컬 IP로 바꿔서 사용하세요 (예: http://192.168.0.10:4000)
// 실기기에서 테스트할 때는 localhost가 기기 자신을 가리키므로 반드시 PC의 IP로 교체해야 합니다.
export const API_BASE_URL = "http://localhost:4000";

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
