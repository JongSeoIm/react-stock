import './globals.css'

export const metadata = {
  title: '미국 주식 대시보드',
  description: 'Finnhub API로 종목 시세와 시장 정보를 확인하는 주식 대시보드',
}

export default function RootLayout({ children }) {
  return (
    <html lang='ko'>
      <body>{children}</body>
    </html>
  )
}
