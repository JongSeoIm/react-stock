// Copyright (c) 2026 Jong Seo Im. All rights reserved.
import 'server-only'

const FINNHUB_URL = 'https://finnhub.io/api/v1'

async function finnhubRequest(path, params = {}) {
  const apiKey = process.env.FINNHUB_API_KEY
  if (!apiKey) throw new Error('FINNHUB_API_KEY가 설정되지 않았습니다.')

  const url = new URL(`${FINNHUB_URL}${path}`)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  })
  url.searchParams.set('token', apiKey)

  let response
  try {
    response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('Finnhub 응답 시간이 초과되었습니다.')
    throw error
  }

  if (!response.ok) throw new Error(`Finnhub 요청 실패: ${response.status}`)
  const data = await response.json()
  if (data.error) throw new Error(data.error)
  return data
}

export async function searchStocks(query) {
  const data = await finnhubRequest('/search', { q: query })
  return (data.result ?? [])
    .filter((item) => item.symbol && item.description)
    .slice(0, 8)
    .map((item) => ({
      symbol: item.symbol,
      name: item.description,
      type: item.type,
      price: 0,
      change: 0,
    }))
}

export async function getStockQuote(symbol) {
  const data = await finnhubRequest('/quote', { symbol })
  if (data.c === 0 && data.pc === 0) throw new Error(`${symbol} 시세를 찾을 수 없습니다.`)
  return {
    symbol,
    price: data.c,
    priceChange: data.d,
    change: data.dp,
    high: data.h,
    low: data.l,
    open: data.o,
    previousClose: data.pc,
  }
}

export async function getCompanyProfile(symbol) {
  const data = await finnhubRequest('/stock/profile2', { symbol })
  if (!data.ticker) throw new Error(`${symbol} 기업 정보를 찾을 수 없습니다.`)
  return {
    symbol: data.ticker,
    name: data.name,
    country: data.country,
    currency: data.currency,
    exchange: data.exchange,
    industry: data.finnhubIndustry,
    ipo: data.ipo,
    logo: data.logo,
    marketCapitalization: data.marketCapitalization,
    weburl: data.weburl,
  }
}

export async function getRecommendationTrends(symbol) {
  const data = await finnhubRequest('/stock/recommendation', { symbol })
  return data.slice(0, 4).reverse()
}

export async function getEarnings(symbol) {
  return finnhubRequest('/stock/earnings', { symbol, limit: 4 })
}

export async function getCompanyNews(symbol, from, to) {
  const data = await finnhubRequest('/company-news', { symbol, from, to })
  return data.slice(0, 20)
}

export async function getStockCandles(symbol, resolution, from, to) {
  const data = await finnhubRequest('/stock/candle', { symbol, resolution, from, to })
  if (data.s !== 'ok' || !Array.isArray(data.c)) {
    throw new Error(`${symbol} 캔들 데이터를 찾을 수 없습니다.`)
  }
  const isDateResolution = ['D', 'W', 'M'].includes(resolution)

  return data.c.map((close, index) => ({
    time: new Date(data.t[index] * 1000).toLocaleString('ko-KR', {
      month: isDateResolution ? 'numeric' : undefined,
      day: isDateResolution ? 'numeric' : undefined,
      hour: !isDateResolution ? '2-digit' : undefined,
      minute: !isDateResolution ? '2-digit' : undefined,
    }),
    price: Number(close.toFixed(2)),
  }))
}
