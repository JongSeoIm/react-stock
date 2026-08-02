'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const ranges = [
  { value: '5S', label: '5초', description: '최근 5초 · 주기적 조회' },
  { value: '30S', label: '30초', description: '최근 30초 · 주기적 조회' },
  { value: '1MIN', label: '1분', description: '최근 1분 · 주기적 조회' },
  { value: '1D', label: '1일', description: '1일 · 5분 간격' },
  { value: '1W', label: '1주', description: '1주 · 1시간 간격' },
  { value: '1M', label: '1개월', description: '1개월 · 일별 종가' },
  { value: '1Y', label: '1년', description: '1년 · 주별 종가' },
]

const realtimeWindows = {
  '5S': 5 * 1000,
  '30S': 30 * 1000,
  '1MIN': 60 * 1000,
}

function createInitialData(price) {
  const base = Number(price) || 100
  const offsets = [-1.3, -0.8, -1, -0.1, 0.35, 0.12, 0.9, 0.62, 1.18, 0.84, 1.42, 1.06]
  return offsets.map((offset, index) => ({
    time: `${String(9 + Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`,
    price: Number((base + offset).toFixed(2)),
  }))
}

function formatTradeTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

function ChartTooltip({ active, payload, label, firstPrice }) {
  if (!active || !payload?.length) return null
  const value = Number(payload[0].value)
  const changeRate = firstPrice ? ((value - firstPrice) / firstPrice) * 100 : 0

  return (
    <div className='chart-tooltip'>
      <span>{label}</span>
      <strong>${value.toFixed(2)}</strong>
      <span className={changeRate >= 0 ? 'positive' : 'negative'}>
        {changeRate >= 0 ? '+' : ''}{changeRate.toFixed(2)}%
      </span>
    </div>
  )
}

export default function StockChart({
  symbol,
  price = 100,
  stockHistory,
  demoHistory,
}) {
  const [initialData, setInitialData] = useState(() => createInitialData(price))
  const [range, setRange] = useState('1D')
  const [streamMode, setStreamMode] = useState('demo')

  useEffect(() => {
    if (realtimeWindows[range]) return

    const controller = new AbortController()

    fetch(`/api/stock/${symbol}/chart?range=${range}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : createInitialData(price))
      .then((data) => setInitialData(data))
      .catch((error) => {
        if (error.name !== 'AbortError') setInitialData(createInitialData(price))
      })

    return () => controller.abort()
  }, [price, range, symbol])

  const chartData = useMemo(() => {
    const basePrice = initialData.at(-1)?.price ?? Number(price)
    const realtimeWindow = realtimeWindows[range]

    if (streamMode === 'stock') {
      const livePoints = stockHistory.map((trade) => ({
        time: formatTradeTime(trade.timestamp),
        timestamp: trade.timestamp,
        price: Number(trade.price.toFixed(2)),
        live: true,
      }))

      if (realtimeWindow) {
        const latestTimestamp = livePoints.at(-1)?.timestamp
        const visiblePoints = livePoints.filter(
          (point) => point.timestamp >= latestTimestamp - realtimeWindow
        )
        return visiblePoints.length > 0
          ? visiblePoints
          : [{ time: '체결 대기', price: Number(price) }]
      }

      if (range !== '1D') return initialData
      return [...initialData, ...livePoints].slice(-60)
    }

    if (range !== '1D' && !realtimeWindow) return initialData
    if (demoHistory.length < 2) return initialData

    const firstBitcoinPrice = demoHistory[0].price
    const demoPoints = demoHistory.map((trade) => {
      const bitcoinRate = (trade.price - firstBitcoinPrice) / firstBitcoinPrice
      return {
        time: formatTradeTime(trade.timestamp),
        timestamp: trade.timestamp,
        price: Number((basePrice * (1 + bitcoinRate * 3)).toFixed(2)),
        demo: true,
      }
    })

    if (realtimeWindow) {
      const latestTimestamp = demoPoints.at(-1)?.timestamp
      const visiblePoints = demoPoints.filter(
        (point) => point.timestamp >= latestTimestamp - realtimeWindow
      )
      return visiblePoints.length > 0
        ? visiblePoints
        : [{ time: '체결 대기', price: Number(price) }]
    }

    return [...initialData, ...demoPoints].slice(-60)
  }, [demoHistory, initialData, price, range, stockHistory, streamMode])

  const firstPrice = chartData[0]?.price ?? Number(price)
  const lastPrice = chartData.at(-1)?.price ?? firstPrice
  const highPrice = Math.max(...chartData.map((item) => item.price))
  const lowPrice = Math.min(...chartData.map((item) => item.price))
  const rising = lastPrice >= firstPrice
  const changeRate = firstPrice ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0
  const hasStreamData = streamMode === 'demo' ? demoHistory.length > 1 : stockHistory.length > 0
  const selectedRange = ranges.find((item) => item.value === range)

  return (
    <div className='chart-container'>
      <div className='chart-controls'>
        <div className='stream-mode' aria-label='시세 데이터 모드 선택'>
          <button
            type='button'
            className={streamMode === 'stock' ? 'active' : ''}
            onClick={() => setStreamMode('stock')}
          >
            실제 주식
          </button>
          <span className='tab-separator' aria-hidden='true'>·</span>
          <button
            type='button'
            className={streamMode === 'demo' ? 'active' : ''}
            onClick={() => setStreamMode('demo')}
          >
            BTC 시연
          </button>
        </div>

        <div className='range-tabs' aria-label='차트 기간 선택'>
          {ranges.map((item, index) => (
            <Fragment key={item.value}>
              {index > 0 && <span className='tab-separator' aria-hidden='true'>·</span>}
              <button
                type='button'
                className={range === item.value ? 'active' : ''}
                aria-pressed={range === item.value}
                onClick={() => setRange(item.value)}
              >
                {item.label}
              </button>
            </Fragment>
          ))}
        </div>
      </div>

      <div className='stream-status'>
        <span>{selectedRange.description}</span>
        <span>
          {realtimeWindows[range]
            ? streamMode === 'demo'
              ? hasStreamData ? 'BTC 시세 반영 중' : 'BTC 시세 조회 대기'
              : hasStreamData ? `${symbol} 시세 반영 중` : '미국 시장 휴장 또는 조회 대기'
            : range !== '1D'
            ? '기간별 종가 조회'
            : streamMode === 'demo'
            ? hasStreamData ? 'BTC 변동률을 주가에 반영 중' : 'BTC 시세 조회 대기'
            : hasStreamData ? `${symbol} 시세 반영 중` : '미국 시장 휴장 또는 조회 대기'}
        </span>
      </div>

      <div className='chart-summary'>
        <strong>${Number(lastPrice).toFixed(2)}</strong>
        <span className={rising ? 'positive' : 'negative'}>
          {rising ? '+' : ''}{changeRate.toFixed(2)}%
        </span>
      </div>

      <div className='chart-stats' aria-label='차트 주요 값'>
        <div><span>기간 시작</span><strong>${Number(firstPrice).toFixed(2)}</strong></div>
        <div><span>기간 고가</span><strong>${Number(highPrice).toFixed(2)}</strong></div>
        <div><span>기간 저가</span><strong>${Number(lowPrice).toFixed(2)}</strong></div>
        <div><span>기간 등락</span><strong className={rising ? 'positive' : 'negative'}>{rising ? '+' : ''}{changeRate.toFixed(2)}%</strong></div>
      </div>

      <div className='chart-area'>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={chartData} margin={{ top: 8, right: 6, bottom: 0, left: 0 }}>
            <CartesianGrid stroke='#e1e1e1' strokeDasharray='3 3' />
            <XAxis dataKey='time' minTickGap={36} tick={{ fill: '#666', fontSize: 11 }} />
            <YAxis orientation='right' domain={['dataMin - 1', 'dataMax + 1']} tick={{ fill: '#666', fontSize: 11 }} width={58} />
            <Tooltip content={<ChartTooltip firstPrice={firstPrice} />} />
            <ReferenceLine y={firstPrice} stroke='#888' strokeDasharray='4 4' />
            <ReferenceDot
              x={chartData.at(-1)?.time}
              y={lastPrice}
              r={4}
              fill={rising ? '#1769aa' : '#c43b3b'}
              stroke='#ffffff'
              label={{ value: '현재', position: 'top', fill: '#666', fontSize: 10 }}
            />
            <Line
              type='monotone'
              dataKey='price'
              stroke={rising ? '#1769aa' : '#c43b3b'}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
