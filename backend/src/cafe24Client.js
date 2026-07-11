/**
 * cafe24Client.js
 * 카페24 Admin API 연동 모듈.
 *
 * ⚠️ 중요: 아래 API 경로/필드명 중 일부(특히 회원등급별 가격 조회 부분)는
 * 카페24 Admin API 문서(https://developers.cafe24.com/docs/api/admin/)를
 * 실제 Postman으로 호출해보면서 응답 필드명을 정확히 맞춰야 하는 부분입니다.
 * (API 버전에 따라 응답 스키마가 조금씩 다를 수 있어, 자동화 문서만으로
 *  100% 확정하지 않고 "TODO: 실제 응답 확인 후 필드명 조정" 표시를 남겨뒀습니다)
 */
import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "./config.js";
import { mockProducts } from "./mockData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_FILE = path.join(__dirname, "..", "cafe24_token.json");

const API_BASE = () => `https://${config.cafe24.mallId}.cafe24api.com`;

// ---------------- 토큰 저장/로드 ----------------
function loadToken() {
  if (!fs.existsSync(TOKEN_FILE)) return null;
  return JSON.parse(fs.readFileSync(TOKEN_FILE, "utf-8"));
}

function saveToken(tokenData) {
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokenData, null, 2), "utf-8");
}

// ---------------- OAuth ----------------
export function getAuthorizeUrl(state = "init") {
  const scopes = [
    "mall.read_product", "mall.write_product",
    "mall.read_order", "mall.write_order",
    "mall.read_customer", "mall.write_customer",
  ].join(",");

  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.cafe24.clientId,
    redirect_uri: config.cafe24.redirectUri,
    scope: scopes,
    state,
  });

  return `${API_BASE()}/api/v2/oauth/authorize?${params.toString()}`;
}

export async function exchangeCodeForToken(code) {
  const basicAuth = Buffer.from(
    `${config.cafe24.clientId}:${config.cafe24.clientSecret}`
  ).toString("base64");

  const resp = await axios.post(
    `${API_BASE()}/api/v2/oauth/token`,
    new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: config.cafe24.redirectUri,
    }),
    {
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  saveToken(resp.data);
  return resp.data;
}

async function refreshAccessToken() {
  const current = loadToken();
  if (!current?.refresh_token) {
    throw new Error("저장된 refresh_token이 없습니다. OAuth 인증을 다시 진행하세요.");
  }

  const basicAuth = Buffer.from(
    `${config.cafe24.clientId}:${config.cafe24.clientSecret}`
  ).toString("base64");

  const resp = await axios.post(
    `${API_BASE()}/api/v2/oauth/token`,
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: current.refresh_token,
    }),
    {
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  saveToken(resp.data);
  return resp.data;
}

async function getValidAccessToken() {
  const token = loadToken();
  if (!token) throw new Error("인증 토큰이 없습니다. /auth/cafe24/authorize로 먼저 인증하세요.");

  const issuedAt = new Date(token.issued_at || token.obtained_at || 0).getTime();
  const expiresInMs = (token.expires_in || 7200) * 1000;
  const isExpired = Date.now() > issuedAt + expiresInMs - 60_000; // 60초 여유

  if (isExpired) {
    const refreshed = await refreshAccessToken();
    return refreshed.access_token;
  }
  return token.access_token;
}

async function apiRequest(method, endpoint, data = null) {
  const accessToken = await getValidAccessToken();
  const resp = await axios({
    method,
    url: `${API_BASE()}/api/v2${endpoint}`,
    data,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Cafe24-Api-Version": config.cafe24.apiVersion,
    },
  });
  return resp.data;
}

// ---------------- 상품 ----------------
export async function getProducts({ isWholesale = true } = {}) {
  if (config.mockMode) {
    return mockProducts.map((p) => ({
      ...p,
      applied_price: isWholesale ? p.wholesale_price : p.retail_price,
    }));
  }

  // TODO: 실제 응답 확인 후 필드명 조정 필요
  const data = await apiRequest("GET", "/admin/products?limit=100");
  return data.products.map((p) => ({
    product_no: p.product_no,
    product_name: p.product_name,
    retail_price: Number(p.price),
    // 회원등급별 가격은 /admin/products/{product_no}/customerbenefits 등
    // 별도 리소스 호출이 필요할 수 있습니다. 여기서는 우선 정가를 반환하고,
    // 도매가 로직은 routes/products.js에서 회원등급 기준으로 보정합니다.
    applied_price: Number(p.price),
    stock: p.quantity ?? null,
  }));
}

// ---------------- 주문 ----------------
export async function createCafe24Order({ partner, items }) {
  if (config.mockMode) {
    return {
      order_id: `MOCK-${Date.now()}`,
      mock: true,
    };
  }

  // TODO: 실제 주문 생성 API 파라미터는 카페24 Admin API "주문(Order)" 리소스
  // 문서를 기준으로 정확히 맞춰야 합니다 (배송지, 결제수단, 품목 옵션 등 필수값 다수).
  const payload = {
    order: {
      order_name: partner.businessName,
      buyer_name: partner.contactName,
      buyer_email: partner.email,
      buyer_phone: partner.phone,
      payment_method: ["A010013"], // 예시: 무통장입금 코드 (실제 코드는 문서 확인 필요)
      items: items.map((item) => ({
        product_no: item.productNo,
        quantity: item.quantity,
      })),
    },
  };

  const data = await apiRequest("POST", "/admin/orders", payload);
  return data;
}
