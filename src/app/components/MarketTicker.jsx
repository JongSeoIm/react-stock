'use client'

import { FaStar } from 'react-icons/fa'
import useHydrated from '../hooks/useHydrated'
import { marketStocks } from '../lib/market'
import useStockStore from '../store/useStockStore'

const tickerStocks = marketStocks.slice(0, 8)

export default function MarketTicker({ activeSymbol, onSelectStock, trades }) {
  const hydrated = useHydrated()
  const watchlist = useStockStore((state) => state.watchlist)

  return (
    <section className='ticker-bar' aria-label='주요 종목 시세'>
        <div className='ticker-track'>
          {tickerStocks.map((stock) => {
            const livePrice = trades[stock.symbol]?.price
            const isSaved = hydrated && watchlist.includes(stock.symbol)
            return (
              <button
                key={stock.symbol}
                type='button'
                className={`ticker-item ${activeSymbol === stock.symbol ? 'active' : ''}`}
                onClick={() => onSelectStock(stock)}
              >
                {isSaved && <FaStar className='ticker-star' aria-label='관심 종목' />}
                <span>{stock.symbol}</span>
                <strong>${Number(livePrice ?? stock.price).toFixed(2)}</strong>
                <small className={stock.change >= 0 ? 'positive' : 'negative'}>
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                </small>
              </button>
            )
          })}
        </div>
    </section>
  )
}
