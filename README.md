# 카페24 연동 B2B 도매 주문 앱

도매 거래처가 모바일 앱으로 로그인해서 도매가로 상품을 조회하고 주문하면,
관리자 승인을 거쳐 카페24 쇼핑몰에 실제 주문이 생성되는 시스템입니다.

```
[거래처 모바일 앱] ⇄ [자체 백엔드 서버] ⇄ [카페24 Admin API]
    (mobile/)              (backend/)
```

카페24 API 키를 자체 백엔드 서버에서만 보관하고, 모바일 앱은 절대 카페24 키에
직접 접근하지 않도록 설계했습니다 (보안상 이유 — 앱을 디컴파일해도 키가 노출되지 않음).

## 실행 순서

1. **백엔드 먼저 실행** — `backend/README.md` 참고 (카페24 키 없이 MOCK 모드로 바로 테스트 가능)
2. **모바일 앱 실행** — `mobile/README.md` 참고 (Expo Go 앱으로 바로 확인 가능)
3. 카페24 API 키 발급되면 `backend/.env`에 입력 → 자동으로 실제 연동 전환

## 지금 바로 본인 휴대폰으로 테스트하기 (가장 빠른 길)

아래 순서대로 하면 15분 안에 본인 휴대폰에서 직접 눌러볼 수 있습니다.
**Expo 계정도, Apple/Google 개발자 계정도 필요 없습니다.**

### ① 백엔드를 임시로 인터넷에 공개 (localtunnel 사용, 가입 불필요)

> ⚠️ localtunnel 자체는 이 환경의 네트워크 제약(패키지 저장소만 접근 가능)으로
> 여기서 직접 실행 검증은 못했습니다. 널리 쓰이는 표준적인 방법이지만, 만약
> 안 될 경우 대안으로 `npx ngrok http 4000` (ngrok 무료 계정 필요)을 써보세요.

터미널 1:
```bash
cd backend
npm install
npm start
```

터미널 2 (백엔드 실행한 채로 새 터미널 열기):
```bash
npx localtunnel --port 4000
```
`your url is: https://xxxx-xxxx.loca.lt` 같은 주소가 나옵니다. 이 주소를 복사해두세요.

> localtunnel은 첫 접속 시 브라우저에 경고 페이지가 한 번 뜰 수 있는데,
> 앱에서 API 호출할 때는 문제없이 통과됩니다. 만약 오류가 나면
> `mobile/src/api/client.js`의 fetch 헤더에 `"Bypass-Tunnel-Reminder": "true"`를
> 추가해주세요.

### ② 모바일 앱에 그 주소 연결

`mobile/src/api/client.js` 파일을 열어서:
```js
export const API_BASE_URL = "https://xxxx-xxxx.loca.lt"; // ①에서 복사한 주소로 교체
```

### ③ 앱 실행 후 휴대폰으로 스캔

```bash
cd mobile
npm install
npx expo start --tunnel
```
휴대폰에 **Expo Go** 앱을 설치한 뒤(App Store/Play Store에서 검색), 터미널에 뜨는
QR코드를 스캔하면 바로 앱이 열립니다. 컴퓨터와 같은 Wi-Fi가 아니어도 됩니다.

이제 회원가입 → (관리자 승인 필요, 아래 참고) → 로그인 → 상품 담기 → 주문까지
전부 본인 손으로 눌러볼 수 있습니다.

**가입한 계정 승인하는 법**: 터미널에서 아래처럼 관리자 승인 API를 호출하세요
(방금 가입한 이메일의 `partnerId`는 회원가입 응답에 찍힙니다):
```bash
curl -X POST https://xxxx-xxxx.loca.lt/auth/admin/partners/1/approve \
  -H "x-admin-key: admin-dev-key"
```

## 거래처들에게 나눠줄 실제 설치 앱(APK) 만들기

localtunnel/Expo Go는 테스트용입니다. 거래처들에게 실제로 배포하려면
백엔드를 정식으로 호스팅하고, 앱을 빌드해야 합니다.

### ① 백엔드 정식 배포 (Render 무료 티어 추천)

1. [render.com](https://render.com) 가입 (GitHub 계정으로 바로 가능)
2. 이 프로젝트를 본인 GitHub 저장소에 올리기
3. Render 대시보드에서 "New > Web Service" → 저장소 선택 → `backend` 폴더 지정
   (이미 넣어둔 `backend/render.yaml` 덕분에 설정값이 자동으로 채워집니다)
4. 배포 완료되면 `https://b2b-order-backend-xxxx.onrender.com` 같은 고정 주소가 생깁니다

### ② 모바일 앱 빌드

`mobile/src/api/client.js`의 `API_BASE_URL`을 위에서 받은 Render 주소로 교체한 뒤:

```bash
cd mobile
npm install -g eas-cli
eas login          # Expo 무료 계정 필요 (expo.dev에서 가입)
eas build --profile preview --platform android
```

10~20분 뒤 다운로드 링크가 나옵니다. 그 링크를 거래처에 카카오톡/문자로 보내면
바로 설치할 수 있어요. (`mobile/eas.json`에 필요한 빌드 설정을 이미 넣어뒀습니다)

iOS는 Apple 개발자 계정(연 99달러)이 필요해서, 우선 Android로 먼저 테스트해보고
필요하면 iOS도 진행하는 걸 추천드려요.

## 이미 검증된 부분

이 프로젝트는 이미 다음 흐름을 실제로 실행해서 확인했습니다 (MOCK 모드):
회원가입 → 승인 대기 → 관리자 승인 → 로그인 → 도매가 카탈로그 조회 →
최소주문수량 검증 → 주문 제출 → 관리자 승인 → 카페24 주문 푸시(MOCK)

## 아직 확인이 필요한 부분

- `backend/src/cafe24Client.js`의 실제 카페24 API 응답 필드명 (TODO 표시됨,
  Postman으로 실제 호출 후 확인 필요)
- 모바일 앱은 React Native/Expo 문법 검증(Babel)까지는 마쳤지만, 실제
  기기·에뮬레이터에서의 동작 테스트는 못했습니다 (이 환경에 모바일
  시뮬레이터가 없어서요) — 위 "지금 바로 테스트하기" 순서대로 확인해주세요.

