# B2B 도매 주문 앱 (React Native / Expo)

거래처가 로그인해서 도매가로 상품을 조회하고 주문하는 모바일 앱입니다.
`../backend`와 함께 동작합니다 (백엔드를 먼저 실행하세요).

## 실행 방법

```bash
npm install
npm start
```

터미널에 QR코드가 뜨면, 휴대폰에 **Expo Go** 앱을 설치한 뒤 스캔하면 바로 실행됩니다.
(iOS는 카메라 앱으로, Android는 Expo Go 앱 내 스캐너로 스캔)

## 실기기에서 테스트할 때 꼭 확인할 것

`src/api/client.js`의 `API_BASE_URL`이 기본값 `http://localhost:4000`으로
되어 있는데, **휴대폰 실기기에서는 이 주소가 휴대폰 자신을 가리켜서 백엔드에
연결되지 않습니다.** 컴퓨터의 로컬 IP로 바꿔주세요.

```js
// 예시: 맥/윈도우에서 ipconfig 또는 ifconfig로 확인한 IP
export const API_BASE_URL = "http://192.168.0.15:4000";
```

(컴퓨터와 휴대폰이 같은 Wi-Fi에 연결되어 있어야 합니다)

## 거래처에게 배포할 설치용 앱 만들기 (EAS Build)

Expo Go는 개발 중 테스트용입니다. 거래처들이 실제로 설치해서 쓰려면
"빌드"를 해서 진짜 설치 파일을 만들어야 합니다.

⚠️ **빌드 전에 `API_BASE_URL`을 실제로 배포된 백엔드 주소(https://...)로
바꿔야 합니다.** `localhost`나 사내 IP는 거래처 휴대폰에서 접근이 안 됩니다.
백엔드를 Railway, Render, 카페24 자체 호스팅 등 어디든 배포한 뒤 그 주소를 넣으세요.

### Android (스토어 없이 바로 배포 가능)

```bash
npm install -g eas-cli
eas login          # Expo 계정 필요 (무료 가입 가능, expo.dev)
eas build:configure
eas build --profile preview --platform android
```

빌드가 끝나면(보통 10~20분) 링크가 나옵니다. 그 링크를 거래처에 카카오톡/문자로
보내면, 링크 클릭 → APK 다운로드 → 설치 순서로 바로 설치할 수 있습니다.
(안드로이드는 "출처를 알 수 없는 앱" 설치 허용을 한 번 눌러줘야 할 수 있어요)

### iOS (Apple 개발자 계정 필요, 연 99달러)

```bash
eas build --profile preview --platform ios
eas submit --platform ios   # TestFlight로 업로드
```

TestFlight 초대 링크를 거래처에 보내면, TestFlight 앱을 통해 설치할 수 있습니다.
(최대 10,000명까지 초대 가능)

### 참고

- `eas.json`에 이미 `preview` 프로파일을 만들어뒀습니다 (스토어 심사 없이 바로
  설치 가능한 내부 배포용 설정)
- 이후 버전 업데이트 시에도 같은 명령어로 새 빌드를 만들어 재배포하면 됩니다
- 거래처가 많아지고 정식 운영 단계로 가면, Play 스토어/App 스토어 정식 등록도
  고려해볼 수 있어요 (`production` 프로파일 사용)

## 화면 구성

- **로그인 / 가입 신청** — 거래처 이메일+비밀번호 로그인, 신규 거래처는 가입 신청 후 관리자 승인 대기
- **상품 카탈로그** — 도매가 자동 적용, 박스 단위 수량 조절, 최소주문수량 표시
- **장바구니** — 수량 조정, 합계 확인 후 주문 제출
- **주문 내역** — 승인 대기/승인됨/반려됨 상태 확인

## 다음 단계로 추가하면 좋은 기능

- 상품 이미지 표시 (현재는 카테고리 이니셜 플레이스홀더)
- 카테고리별 필터/검색
- 푸시 알림 (주문 승인 시 알림)
- 재주문(이전 주문 다시 담기) 기능
- 거래처별 전용 카탈로그 (특정 상품만 노출)

## 폴더 구조

```
mobile/
├── App.js                      # 네비게이션 진입점
├── src/
│   ├── theme.js                 # 색상/타이포 디자인 토큰
│   ├── api/client.js            # 백엔드 API 호출
│   ├── context/
│   │   ├── AuthContext.js       # 로그인 상태 관리
│   │   └── CartContext.js       # 장바구니 상태 관리
│   ├── components/
│   │   └── ProductCard.js
│   └── screens/
│       ├── LoginScreen.js
│       ├── SignupScreen.js
│       ├── CatalogScreen.js
│       ├── CartScreen.js
│       └── OrderHistoryScreen.js
```
