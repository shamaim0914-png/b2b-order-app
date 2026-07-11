# B2B 도매 주문 백엔드

카페24 쇼핑몰과 연동되는 도매 거래처 전용 주문 백엔드입니다.
카페24 API 키가 없어도 **MOCK 모드**로 바로 실행/테스트할 수 있습니다.

## 빠른 시작 (카페24 키 없이 바로 테스트)

```bash
npm install
cp .env.example .env
npm start
```

`http://localhost:4000/health` 접속 시 `{"ok":true,"mockMode":true}`가 뜨면 정상입니다.

## 전체 흐름 (테스트 순서)

1. `POST /auth/partners/signup` - 거래처 가입 신청
2. `POST /auth/admin/partners/:id/approve` (헤더 `x-admin-key: admin-dev-key`) - 관리자 승인
3. `POST /auth/partners/login` - 로그인 → JWT 토큰 발급
4. `GET /api/products` (헤더 `Authorization: Bearer <토큰>`) - 도매가 카탈로그 조회
5. `POST /api/orders` - 주문 제출 (최소주문수량 자동 검증)
6. `POST /api/orders/admin/:id/approve` (관리자) - 승인 시 카페24로 실제 주문 생성

## 카페24 실제 연동으로 전환하기

1. [카페24 개발자센터](https://developers.cafe24.com)에서 앱 생성 (독립형/설치형) 후
   Client ID/Secret 발급
2. `.env`에 `CAFE24_MALL_ID`, `CAFE24_CLIENT_ID`, `CAFE24_CLIENT_SECRET` 입력
   → 이 순간부터 자동으로 MOCK 모드가 꺼지고 실제 API를 호출합니다.
3. 서버 실행 후 브라우저로 `http://localhost:4000/auth/cafe24/authorize` 접속
   → 카페24 로그인 및 권한 동의 → 자동으로 토큰 저장 (`cafe24_token.json`)
4. 이후 `/api/products`, `/api/orders`가 실제 쇼핑몰 데이터를 사용합니다.

⚠️ **`src/cafe24Client.js`의 상품/주문 API 응답 필드명은 실제 연동 시
[카페24 Admin API 문서](https://developers.cafe24.com/docs/api/admin/)를
Postman 등으로 직접 호출해보면서 정확히 맞춰야 하는 부분(TODO 표시됨)이
있습니다.** API 버전에 따라 응답 스키마가 조금씩 다를 수 있어 미리
100% 확정해두지 않았습니다.

## 회원등급별 도매가 설정 (카페24 어드민)

1. 카페24 관리자 페이지 > 회원 > 회원등급 관리에서 "도매거래처" 등급 생성
2. 상품 등록/수정 화면에서 해당 등급 전용 판매가 설정
3. `.env`의 `CAFE24_WHOLESALE_GRADE_CODE`에 등급 코드 입력

## 폴더 구조

```
backend/
├── src/
│   ├── config.js         # 환경변수 + MOCK 모드 자동 판별
│   ├── db.js              # 파일 기반 간이 DB (거래처/주문) - 운영시 PostgreSQL 등으로 교체 권장
│   ├── mockData.js        # 카페24 키 없을 때 쓰는 샘플 상품
│   ├── cafe24Client.js    # 카페24 OAuth + Admin API 클라이언트
│   ├── middleware.js      # JWT 인증(거래처) / 관리자 인증
│   ├── routes/
│   │   ├── auth.js        # 회원가입/로그인/관리자 승인/카페24 OAuth
│   │   ├── products.js    # 상품 카탈로그 (도매가 적용)
│   │   └── orders.js      # 주문 제출/승인/카페24 푸시
│   └── server.js
└── .env.example
```

## 보안 체크리스트 (운영 전 필수)

- [ ] `JWT_SECRET`을 임의의 긴 랜덤 문자열로 교체
- [ ] `ADMIN_KEY`를 강력한 값으로 교체하고, 관리자 기능은 별도 인증 시스템으로 고도화
- [ ] `data.json`, `cafe24_token.json`, `.env`를 git에 커밋하지 말 것 (`.gitignore`에 추가)
- [ ] HTTPS 적용 (실제 배포시 카페24 콜백 URL도 https로 등록)
