# React Stock

> 미국 주식 종목을 검색하고 시세, 기업 정보와 관련 데이터를 한 화면에서 확인하는 반응형 대시보드

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=111" alt="React">
  <img src="https://img.shields.io/badge/Recharts-22B5BF?style=flat-square" alt="Recharts">
  <img src="https://img.shields.io/badge/Zustand-443E38?style=flat-square" alt="Zustand">
  <img src="https://img.shields.io/badge/Finnhub_API-1E9B8A?style=flat-square" alt="Finnhub API">
</p>

React Stock은 미국 주식 종목의 시세와 기업 정보를 빠르게 살펴보기 위해 만든 개인 대시보드입니다. Finnhub 데이터를 Next.js 서버 API Route로 조회하고, 관심 종목은 브라우저 Local Storage에 저장합니다.

<p align="center">
  <img src="docs/images/dashboard-desktop.png" alt="React Stock 데스크톱 대시보드" width="80%">
</p>

### 주요 기능

- 기업명·티커 기반 종목 검색과 350ms 디바운스
- 현재가·등락률·기업 정보와 기간별 가격 차트 조회
- 관련 뉴스, 전문가 투자의견과 최근 실적 확인
- Zustand persist 기반 관심 종목 저장과 브라우저 재방문 시 복원
- 로딩·오류·데이터 없음 상태와 데스크톱·모바일 반응형 레이아웃 처리

### 실행

Node.js와 Finnhub API 키가 필요합니다. GitHub Actions 검증은 Node.js 20을 사용합니다.

```bash
npm ci
```

`.env.example`을 `.env.local`로 복사한 뒤 발급받은 키를 입력합니다.

```env
FINNHUB_API_KEY=your_finnhub_api_key
NEXT_PUBLIC_FINNHUB_API_KEY=your_finnhub_api_key
```

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

### 프로젝트 구조

```text
react-stock/
├── docs/images/          # README용 실제 대시보드 화면
├── src/app/api/          # Finnhub 서버 API Routes
├── src/app/components/   # 대시보드 UI 컴포넌트
├── src/app/hooks/        # 검색·시세 조회·hydration Hooks
├── src/app/lib/          # Finnhub 요청과 기본 종목 정보
├── src/app/store/        # Zustand 관심 종목 상태
├── .env.example
└── package.json
```

### 검증

```bash
npm run lint
npm run build
```

`main` 브랜치의 변경은 GitHub Actions에서 의존성 설치, ESLint와 프로덕션 빌드를 실행하도록 구성되어 있습니다.

### 금융 데이터와 API 키 보호

- REST API Route는 서버 전용 `FINNHUB_API_KEY`를 사용합니다.
- 실시간 시세 WebSocket은 브라우저에서 연결하므로 `NEXT_PUBLIC_FINNHUB_API_KEY`를 사용합니다. 이 값은 클라이언트 번들에 포함되므로 비밀값으로 취급할 수 없습니다.
- `.env.local`과 실제 키는 Git에 포함하지 않습니다. 공개 배포 전에는 Finnhub 키의 사용 조건과 노출 위험을 확인하고, 비밀 키가 필요한 연결은 서버 프록시로 분리해야 합니다.
- Finnhub 응답 지연 또는 오류 시 일부 화면은 예시 뉴스·실적·투자의견 또는 차트 데이터를 표시하고 화면 안에 예시 데이터임을 알립니다.
- 이 프로젝트는 종목 정보 확인용이며 투자 판단, 금융 자문이나 수익을 보장하지 않습니다.

### 이후 발전

같은 주제를 팀 프로젝트 [k-fincheck](https://github.com/Lahmless/k-fincheck)에서 국내 주식 대상으로 다시 설계해, KIS 실시간 체결(Kafka)과 공시 기반 AI 대화로 확장했습니다.

---

© 2026 Jong Seo Im. All rights reserved. 자세한 내용은 [LICENSE](LICENSE)를 참고하세요.
