'use client'

import { useEffect, useState } from 'react'
import useStockStore from '@/app/store/useStockStore'

const POLL_INTERVAL_MS = 5000

export default function useStockPolling(symbols) {
  const symbolKey = [...new Set(symbols)].sort().join('|')
  const [status, setStatus] = useState('조회 대기')
  const [trades, setTrades] = useState({})
  const [history, setHistory] = useState({})

  useEffect(() => {
    if (!symbolKey) return

    const subscribedSymbols = symbolKey.split('|')
    let active = true
    let controller = null
    let timer = null

    const poll = async () => {
      controller = new AbortController()

      try {
        const results = await Promise.allSettled(
          subscribedSymbols.map(async (symbol) => {
            const response = await fetch(`/api/stock/${encodeURIComponent(symbol)}`, {
              cache: 'no-store',
              signal: controller.signal,
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error || `${symbol} 조회 실패`)

            return {
              symbol,
              price: Number(data.price),
              timestamp: Date.now(),
            }
          })
        )

        if (!active) return
        const acceptedTrades = results
          .filter((result) => result.status === 'fulfilled')
          .map((result) => result.value)

        if (acceptedTrades.length === 0) {
          setStatus('조회 오류')
          return
        }

        acceptedTrades.forEach((trade) => {
          if (!trade.symbol.includes(':')) {
            useStockStore.getState().setPrice(trade.symbol, trade.price)
          }
        })

        setTrades((current) => ({
          ...current,
          ...Object.fromEntries(acceptedTrades.map((trade) => [trade.symbol, trade])),
        }))
        setHistory((current) => {
          const next = { ...current }
          acceptedTrades.forEach((trade) => {
            next[trade.symbol] = [...(current[trade.symbol] || []), trade].slice(-60)
          })
          return next
        })
        setStatus('5초 간격 갱신')
      } catch (error) {
        if (active && error.name !== 'AbortError') setStatus('조회 오류')
      } finally {
        if (active) timer = window.setTimeout(poll, POLL_INTERVAL_MS)
      }
    }

    poll()

    return () => {
      active = false
      controller?.abort()
      if (timer) window.clearTimeout(timer)
    }
  }, [symbolKey])

  return { status, trades, history }
}
