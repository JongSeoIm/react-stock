// Copyright (c) 2026 Jong Seo Im. All rights reserved.
'use client'

import { useEffect, useState } from 'react'
import { FaRegStar, FaStar } from 'react-icons/fa'
import useHydrated from '@/app/hooks/useHydrated'
import useStockData from '@/app/hooks/useStockData'
import useStockStore from '@/app/store/useStockStore'

function formatNumber(value, digits = 2) {
  return Number(value ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export default function StockInfo({ stock }) {
  const hydrated = useHydrated()
  const { data, loading, error } = useStockData(stock.symbol)
  const [profile, setProfile] = useState(null)
  const watchlist = useStockStore((state) => state.watchlist)
  const addToWatchlist = useStockStore((state) => state.addToWatchlist)
  const removeFromWatchlist = useStockStore((state) => state.removeFromWatchlist)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/stock/${stock.symbol}/profile`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => result && setProfile(result))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') console.error(requestError)
      })
    return () => controller.abort()
  }, [stock.symbol])

  const isSaved = hydrated && watchlist.includes(stock.symbol)
  const displayPrice = data?.price ?? stock.price ?? 0
  const displayChange = data?.change ?? stock.change ?? 0
  const priceChange = data?.priceChange ?? 0
  const isRising = displayChange >= 0

  const metrics = [
    ['시가', data?.open],
    ['고가', data?.high],
    ['저가', data?.low],
    ['전일 종가', data?.previousClose],
    ['시가총액', profile?.marketCapitalization ? `${formatNumber(profile.marketCapitalization / 1000, 1)}B` : null],
  ]

  return (
    <section className='panel quote-overview'>
      <div className='quote-heading'>
        <div>
          <h2>{profile?.name || stock.name || stock.symbol}</h2>
          <p>{stock.symbol} · {profile?.exchange || '미국 시장'} · {profile?.industry || '보통주'}</p>
        </div>
        <button
          className={`watch-toggle ${isSaved ? 'saved' : ''}`}
          type='button'
          onClick={() => isSaved ? removeFromWatchlist(stock.symbol) : addToWatchlist(stock.symbol)}
          disabled={!hydrated}
        >
          {isSaved ? <FaStar aria-hidden='true' /> : <FaRegStar aria-hidden='true' />}
          {isSaved ? '관심 종목 해제' : '관심 종목 추가'}
        </button>
      </div>

      <div className='quote-body'>
        <div className='headline-price'>
          <span>현재가</span>
          {loading ? <span className='price-skeleton' /> : <strong>${formatNumber(displayPrice)}</strong>}
          <p className={isRising ? 'positive' : 'negative'}>
            {isRising ? '+' : ''}${formatNumber(Math.abs(priceChange))}
            <span>{isRising ? '+' : ''}{formatNumber(displayChange)}%</span>
          </p>
          {error && <small className='inline-warning'>실시간 조회 지연 · 기본값 표시</small>}
        </div>

        <dl className='quote-metrics'>
          {metrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value == null ? '—' : label === '시가총액' ? `$${value}` : `$${formatNumber(value)}`}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
