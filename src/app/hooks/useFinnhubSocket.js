// Copyright (c) 2026 Jong Seo Im. All rights reserved.
'use client'

import { useEffect, useRef, useState } from 'react'
import useStockStore from '@/app/store/useStockStore'

export default function useFinnhubSocket(symbols) {
  const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY
  const symbolKey = [...new Set(symbols)].sort().join('|')
  const [status, setStatus] = useState(apiKey ? '연결 대기' : 'API 키 없음')
  const [trades, setTrades] = useState({})
  const [history, setHistory] = useState({})
  const lastUpdateRef = useRef({})

  useEffect(() => {
    if (!apiKey || !symbolKey) return

    const subscribedSymbols = symbolKey.split('|')
    let active = true
    const socket = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`)

    socket.onopen = () => {
      if (!active) return
      setStatus('연결됨')
      subscribedSymbols.forEach((symbol) => {
        socket.send(JSON.stringify({ type: 'subscribe', symbol }))
      })
    }

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data)

        if (message.type === 'error') {
          setStatus(message.msg || '연결 오류')
          return
        }

        if (message.type !== 'trade' || !Array.isArray(message.data)) return

        const now = Date.now()
        const acceptedTrades = {}

        message.data.forEach((trade) => {
          if (!subscribedSymbols.includes(trade.s)) return
          if (now - (lastUpdateRef.current[trade.s] || 0) < 2000) return

          lastUpdateRef.current[trade.s] = now
          acceptedTrades[trade.s] = {
            symbol: trade.s,
            price: Number(trade.p),
            timestamp: Number(trade.t) || now,
          }
        })

        if (Object.keys(acceptedTrades).length === 0) return

        Object.values(acceptedTrades).forEach((trade) => {
          if (!trade.symbol.includes(':')) {
            useStockStore.getState().setPrice(trade.symbol, trade.price)
          }
        })

        setTrades((current) => ({ ...current, ...acceptedTrades }))
        setHistory((current) => {
          const next = { ...current }
          Object.values(acceptedTrades).forEach((trade) => {
            next[trade.symbol] = [...(current[trade.symbol] || []), trade].slice(-60)
          })
          return next
        })
      } catch {
        setStatus('메시지 처리 오류')
      }
    }

    socket.onerror = () => active && setStatus('연결 오류')
    socket.onclose = () => active && setStatus('연결 종료')

    return () => {
      active = false
      if (socket.readyState === WebSocket.OPEN) {
        subscribedSymbols.forEach((symbol) => {
          socket.send(JSON.stringify({ type: 'unsubscribe', symbol }))
        })
      }
      socket.close()
    }
  }, [apiKey, symbolKey])

  return { status, trades, history }
}
