import dotenv from "dotenv";
dotenv.config();

const hasCafe24Credentials = Boolean(
  process.env.CAFE24_MALL_ID &&
  process.env.CAFE24_CLIENT_ID &&
  process.env.CAFE24_CLIENT_SECRET
);

export const config = {
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-change-me",

  cafe24: {
    mallId: process.env.CAFE24_MALL_ID || "",
    clientId: process.env.CAFE24_CLIENT_ID || "",
    clientSecret: process.env.CAFE24_CLIENT_SECRET || "",
    redirectUri: process.env.CAFE24_REDIRECT_URI || "http://localhost:4000/auth/cafe24/callback",
    wholesaleGradeCode: process.env.CAFE24_WHOLESALE_GRADE_CODE || "A0002",
    apiVersion: "2026-03-01",
  },

  // 카페24 키가 없으면 자동으로 목업 데이터로 동작합니다.
  // 실제 키를 .env에 채워넣는 순간 별도 코드 수정 없이 실제 API로 전환됩니다.
  mockMode: !hasCafe24Credentials,
};

if (config.mockMode) {
  console.log("⚠️  카페24 API 키가 설정되지 않아 MOCK 모드로 실행됩니다. (.env 파일 참고)");
}
