import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { signPartnerToken, requireAdmin } from "../middleware.js";
import { getAuthorizeUrl, exchangeCodeForToken } from "../cafe24Client.js";

export const authRouter = Router();

// ---- 거래처 회원가입 (승인 대기 상태로 생성) ----
authRouter.post("/partners/signup", async (req, res) => {
  const { businessName, contactName, email, phone, password } = req.body;
  if (!businessName || !contactName || !email || !password) {
    return res.status(400).json({ error: "필수 정보가 누락되었습니다." });
  }
  if (db.findPartnerByEmail(email)) {
    return res.status(409).json({ error: "이미 등록된 이메일입니다." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const partner = db.createPartner({
    businessName, contactName, email, phone, passwordHash,
  });

  res.status(201).json({
    message: "가입 신청이 접수되었습니다. 관리자 승인 후 로그인이 가능합니다.",
    partnerId: partner.id,
  });
});

// ---- 거래처 로그인 ----
authRouter.post("/partners/login", async (req, res) => {
  const { email, password } = req.body;
  const partner = db.findPartnerByEmail(email);
  if (!partner) return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });

  const valid = await bcrypt.compare(password, partner.passwordHash);
  if (!valid) return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });

  if (partner.status === "pending") {
    return res.status(403).json({ error: "관리자 승인 대기 중입니다." });
  }
  if (partner.status === "rejected") {
    return res.status(403).json({ error: "가입이 거절된 계정입니다. 담당자에게 문의하세요." });
  }

  const token = signPartnerToken(partner);
  res.json({
    token,
    partner: {
      id: partner.id, businessName: partner.businessName,
      contactName: partner.contactName, email: partner.email,
    },
  });
});

// ---- 관리자: 거래처 승인/거절 ----
authRouter.get("/admin/partners", requireAdmin, (req, res) => {
  res.json(db.listPartners({ status: req.query.status }));
});

authRouter.post("/admin/partners/:id/approve", requireAdmin, (req, res) => {
  const partner = db.updatePartnerStatus(Number(req.params.id), "approved");
  if (!partner) return res.status(404).json({ error: "거래처를 찾을 수 없습니다." });
  res.json(partner);
});

authRouter.post("/admin/partners/:id/reject", requireAdmin, (req, res) => {
  const partner = db.updatePartnerStatus(Number(req.params.id), "rejected");
  if (!partner) return res.status(404).json({ error: "거래처를 찾을 수 없습니다." });
  res.json(partner);
});

// ---- 카페24 OAuth (최초 1회, 서버 관리자가 직접 진행) ----
authRouter.get("/cafe24/authorize", (req, res) => {
  res.redirect(getAuthorizeUrl());
});

authRouter.get("/cafe24/callback", async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).send("인증 코드가 없습니다.");
    await exchangeCodeForToken(code);
    res.send("✅ 카페24 연동이 완료되었습니다. 이 창을 닫아도 됩니다.");
  } catch (e) {
    res.status(500).send(`연동 실패: ${e.message}`);
  }
});
