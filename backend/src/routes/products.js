import { Router } from "express";
import { requirePartnerAuth } from "../middleware.js";
import { getProducts } from "../cafe24Client.js";

export const productsRouter = Router();

productsRouter.get("/", requirePartnerAuth, async (req, res) => {
  try {
    const products = await getProducts({ isWholesale: true });
    res.json({ products, mock: undefined });
  } catch (e) {
    res.status(500).json({ error: `상품 조회 실패: ${e.message}` });
  }
});
