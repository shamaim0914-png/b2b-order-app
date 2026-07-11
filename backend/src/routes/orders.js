import { Router } from "express";
import { db } from "../db.js";
import { requirePartnerAuth, requireAdmin } from "../middleware.js";
import { getProducts, createCafe24Order } from "../cafe24Client.js";

export const ordersRouter = Router();

// ---- 거래처: 주문 제출 ----
ordersRouter.post("/", requirePartnerAuth, async (req, res) => {
  const { items } = req.body; // [{ productNo, quantity }]
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "주문 품목이 비어 있습니다." });
  }

  // 최소주문수량 검증 (mock/실 상품 공통)
  const products = await getProducts({ isWholesale: true });
  const errors = [];
  let totalAmount = 0;

  const enrichedItems = items.map((item) => {
    const product = products.find((p) => p.product_no === item.productNo);
    if (!product) {
      errors.push(`상품번호 ${item.productNo}를 찾을 수 없습니다.`);
      return null;
    }
    if (product.min_order_qty && item.quantity < product.min_order_qty) {
      errors.push(`${product.product_name}는 최소 ${product.min_order_qty}개부터 주문 가능합니다.`);
    }
    const lineTotal = product.applied_price * item.quantity;
    totalAmount += lineTotal;
    return {
      productNo: product.product_no,
      productName: product.product_name,
      quantity: item.quantity,
      unitPrice: product.applied_price,
      lineTotal,
    };
  });

  if (errors.length > 0) return res.status(400).json({ error: errors.join(" / ") });

  const order = db.createOrder({
    partnerId: req.partner.id,
    partnerName: req.partner.businessName,
    items: enrichedItems,
    totalAmount,
  });

  res.status(201).json(order);
});

// ---- 거래처: 내 주문 내역 조회 ----
ordersRouter.get("/", requirePartnerAuth, (req, res) => {
  res.json(db.listOrders({ partnerId: req.partner.id }));
});

// ---- 관리자: 전체 주문 조회 ----
ordersRouter.get("/admin", requireAdmin, (req, res) => {
  res.json(db.listOrders({ status: req.query.status }));
});

// ---- 관리자: 주문 승인 → 카페24에 실제 주문 생성 ----
ordersRouter.post("/admin/:id/approve", requireAdmin, async (req, res) => {
  const order = db.findOrderById(Number(req.params.id));
  if (!order) return res.status(404).json({ error: "주문을 찾을 수 없습니다." });
  if (order.status !== "submitted") {
    return res.status(400).json({ error: `이미 처리된 주문입니다. (현재 상태: ${order.status})` });
  }

  const partner = db.findPartnerById(order.partnerId);

  try {
    const cafe24Result = await createCafe24Order({
      partner: {
        businessName: partner.businessName,
        contactName: partner.contactName,
        email: partner.email,
        phone: partner.phone,
      },
      items: order.items.map((i) => ({ productNo: i.productNo, quantity: i.quantity })),
    });

    const updated = db.updateOrder(order.id, {
      status: "pushed_to_cafe24",
      cafe24OrderId: cafe24Result.order_id || cafe24Result.order?.order_id || null,
    });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: `카페24 주문 생성 실패: ${e.message}` });
  }
});

ordersRouter.post("/admin/:id/reject", requireAdmin, (req, res) => {
  const order = db.updateOrder(Number(req.params.id), { status: "rejected" });
  if (!order) return res.status(404).json({ error: "주문을 찾을 수 없습니다." });
  res.json(order);
});
