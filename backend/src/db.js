/**
 * db.js
 * 별도 DB 서버 없이 바로 실행해볼 수 있도록 JSON 파일 기반으로 구현했습니다.
 * 운영 단계로 넘어갈 때는 PostgreSQL/MySQL 등으로 교체하는 것을 권장합니다.
 * (인터페이스만 유지하면 나머지 코드는 수정할 필요 없습니다)
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "..", "data.json");

function load() {
  if (!fs.existsSync(DB_FILE)) {
    return { partners: [], orders: [], _seq: { partner: 0, order: 0 } };
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function save(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export const db = {
  // ---- 거래처(Partner) ----
  createPartner(partner) {
    const data = load();
    data._seq.partner += 1;
    const record = {
      id: data._seq.partner,
      status: "pending", // pending / approved / rejected
      createdAt: new Date().toISOString(),
      ...partner,
    };
    data.partners.push(record);
    save(data);
    return record;
  },
  findPartnerByEmail(email) {
    return load().partners.find((p) => p.email === email) || null;
  },
  findPartnerById(id) {
    return load().partners.find((p) => p.id === id) || null;
  },
  listPartners({ status } = {}) {
    const partners = load().partners;
    return status ? partners.filter((p) => p.status === status) : partners;
  },
  updatePartnerStatus(id, status) {
    const data = load();
    const partner = data.partners.find((p) => p.id === id);
    if (!partner) return null;
    partner.status = status;
    save(data);
    return partner;
  },

  // ---- 주문(Order) ----
  createOrder(order) {
    const data = load();
    data._seq.order += 1;
    const record = {
      id: data._seq.order,
      status: "submitted", // submitted / approved / rejected / pushed_to_cafe24
      cafe24OrderId: null,
      createdAt: new Date().toISOString(),
      ...order,
    };
    data.orders.push(record);
    save(data);
    return record;
  },
  listOrders({ partnerId, status } = {}) {
    let orders = load().orders;
    if (partnerId) orders = orders.filter((o) => o.partnerId === partnerId);
    if (status) orders = orders.filter((o) => o.status === status);
    return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  findOrderById(id) {
    return load().orders.find((o) => o.id === id) || null;
  },
  updateOrder(id, patch) {
    const data = load();
    const order = data.orders.find((o) => o.id === id);
    if (!order) return null;
    Object.assign(order, patch);
    save(data);
    return order;
  },
};
