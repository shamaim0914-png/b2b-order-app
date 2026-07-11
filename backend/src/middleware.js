import jwt from "jsonwebtoken";
import { config } from "./config.js";
import { db } from "./db.js";

export function signPartnerToken(partner) {
  return jwt.sign(
    { partnerId: partner.id, email: partner.email },
    config.jwtSecret,
    { expiresIn: "30d" }
  );
}

export function requirePartnerAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "로그인이 필요합니다." });

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const partner = db.findPartnerById(payload.partnerId);
    if (!partner) return res.status(401).json({ error: "존재하지 않는 계정입니다." });
    if (partner.status !== "approved") {
      return res.status(403).json({ error: "관리자 승인 대기 중인 계정입니다." });
    }
    req.partner = partner;
    next();
  } catch (e) {
    return res.status(401).json({ error: "유효하지 않은 토큰입니다." });
  }
}

// MVP용 간단한 관리자 인증: 헤더에 관리자 키를 담아 요청
// (운영 전환 시 별도 관리자 로그인 시스템으로 교체 권장)
export function requireAdmin(req, res, next) {
  const adminKey = req.headers["x-admin-key"];
  if (!adminKey || adminKey !== (process.env.ADMIN_KEY || "admin-dev-key")) {
    return res.status(403).json({ error: "관리자 권한이 필요합니다." });
  }
  next();
}
