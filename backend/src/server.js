import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true, mockMode: config.mockMode });
});

app.use("/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "서버 오류가 발생했습니다." });
});

app.listen(config.port, () => {
  console.log(`🚀 B2B 주문 백엔드 실행 중: http://localhost:${config.port}`);
  console.log(`   모드: ${config.mockMode ? "MOCK (카페24 키 없음)" : "실서비스 (카페24 연동)"}`);
});
