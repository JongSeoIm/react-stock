# React Stock Dashboard

Finnhub API 기반 미국 주식 정보 대시보드입니다.

> 종목 정보 확인을 위한 프로젝트이며 투자 판단이나 금융 자문을 제공하지 않습니다.

**핵심 기술** Next.js · React · Recharts · Zustand · Finnhub API<br>
**주요 기능** 종목 검색 · 시세 차트 · 뉴스 · 관심 종목<br>
**상태 저장** Browser Local Storage

## 주요 기능

- 기업명·티커 기반 종목 검색과 350ms 디바운스
- 선택 종목의 현재가, 등락률, 기업 정보 조회
- WebSocket 기반 주요 종목 실시간 체결가 전광판
- 실시간 체결 기록과 기간별 데이터를 구분한 가격 차트
- BTC 변동률을 활용한 차트 시연 모드
- 기업 뉴스, 전문가 투자의견, 최근 실적 조회
- Zustand 기반 관심 종목 관리와 브라우저 저장
- 로딩·오류·데이터 없음 상태 처리
- 데스크톱·모바일 반응형 레이아웃

## 시연 화면

### 데스크톱

<p align="center">
  <img src="docs/images/dashboard-desktop.png" alt="React Stock 데스크톱 대시보드" width="100%">
</p>

## 시스템 아키텍처

<p align="center">
  <img src="docs/architecture.svg" alt="React Stock 시스템 아키텍처" width="100%">
</p>

1. React 클라이언트가 종목 검색이나 데이터 조회를 요청합니다.
2. Next.js API Route가 서버 환경변수에서 Finnhub API 키를 읽습니다.
3. 서버가 Finnhub API를 호출하고 필요한 데이터만 클라이언트에 반환합니다.
4. Finnhub WebSocket 연결 하나에서 선택 종목과 주요 종목, BTC 체결가를 구독합니다.
5. 수신한 체결가는 전광판과 단기 차트에 전달하며, 종목 변경이나 컴포넌트 해제 시 구독과 연결을 정리합니다.
6. 관심 종목은 Zustand persist를 통해 브라우저 Local Storage에 저장합니다.

## API 구성

| 경로 | 기능 |
| --- | --- |
| `/api/search` | 종목 검색 |
| `/api/stock/[symbol]` | 현재 시세 |
| `/api/stock/[symbol]/chart` | 기간별 가격 데이터 |
| `/api/stock/[symbol]/profile` | 기업 정보 |
| `/api/stock/[symbol]/recommendation` | 전문가 투자의견 |
| `/api/stock/[symbol]/earnings` | 최근 실적 |
| `/api/news` | 기업 뉴스 |

## API 키 보호

- REST API 요청은 서버 전용 `FINNHUB_API_KEY`를 사용합니다.
- WebSocket 연결은 Finnhub 정책에 따라 브라우저 환경변수 `NEXT_PUBLIC_FINNHUB_API_KEY`를 사용합니다.
- 공개 배포 환경에서는 WebSocket 키의 호출 한도와 도메인 정책을 별도로 관리해야 합니다.
- `.env.local`과 모든 환경변수 파일은 Git에서 제외합니다.
- 공개된 `.env.example`에는 변수명과 예시 값만 제공합니다.

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| Framework | Next.js 16, React 19 |
| Visualization | Recharts |
| State | Zustand, Local Storage |
| Styling | CSS, Responsive Web |
| Data | Finnhub REST API, WebSocket |
| Quality | ESLint, Next.js Production Build |

## 프로젝트 구조

```text
React_Stock/
├── docs/                       # 아키텍처 및 시연 이미지
├── src/app/
│   ├── api/                    # Finnhub 서버 API Routes
│   ├── components/             # 대시보드 UI 컴포넌트
│   ├── hooks/                  # 검색·조회·WebSocket·hydration Hooks
│   ├── lib/                    # Finnhub 요청 및 시장 기본값
│   ├── store/                  # Zustand 관심 종목 상태
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── .env.example
├── package.json
└── README.md
```

## 실행 방법

### 1. 의존성 설치

```bash
npm ci
```

### 2. 환경변수 설정

`.env.example`을 `.env.local`로 복사하고 본인의 Finnhub API 키를 입력합니다.

```env
FINNHUB_API_KEY=your_finnhub_api_key
NEXT_PUBLIC_FINNHUB_API_KEY=your_finnhub_api_key
```

API 키는 [Finnhub](https://finnhub.io/)에서 발급받을 수 있습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)으로 접속합니다.

## 검증

```bash
npm run lint
npm run build
```

## 공개 저장소 정책

다음 항목은 저장소에 포함하지 않습니다.

- `.env.local` 및 실제 Finnhub API 키
- `.next`, `node_modules`, 빌드·캐시 파일
- 개인 설정과 로컬 실행 로그
- 작성 과정의 프롬프트 및 임시 검토 문서
