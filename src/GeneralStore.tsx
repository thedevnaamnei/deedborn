import { useEffect, useState } from 'react'
import type { Character, InventoryItem } from './game'
import { buyFromStore, itemCount, salePrice, sellToStore, STOCK_INTERVAL, stockWindow, storeInventory, storeItemDetails, storeKey, storeStock } from './store'
import { Coins, Icon, RecoveryMeters, useRecoveredVitals } from './ui'
import { maps, type TownId } from './world-data'

interface Props {
  character: Character
  town: TownId
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onTrade: (character: Character, notice: string) => void
  onBack: () => void
  onInventory: () => void
  onReload: () => void
}

export function GeneralStore({ character, town, busy, notice, error, conflict, onTrade, onBack, onInventory, onReload }: Props) {
  const [tab, setTab] = useState<'buy' | 'sell'>('buy')
  const [now, setNow] = useState(Date.now)
  const vitals = useRecoveredVitals(character)
  const locked = busy || conflict
  const seconds = Math.ceil(((stockWindow(now) + 1) * STOCK_INTERVAL - now) / 1000)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const offers = tab === 'buy'
    ? storeStock(character, town, now)
    : storeInventory(character).map(item => ({ item, quantity: itemCount(character, item), price: salePrice(character, item) }))

  function trade(item: InventoryItem) {
    const updated = tab === 'buy' ? buyFromStore(character, town, item) : sellToStore(character, town, item)
    if (updated !== character) onTrade(updated, `${storeItemDetails(character, item).name} ${tab === 'buy' ? 'purchased' : 'sold'} · Saved`)
  }

  return <main className="interior page-width">
    <header className="page-heading">
      <div className="heading-actions"><button className="button quiet" disabled={locked} onClick={onBack}>‹ Town Map</button><h1>General Store</h1></div>
      <div className="heading-actions"><button className="button quiet" disabled={locked} onClick={onInventory}>Inventory</button></div>
    </header>
    <section className="paper store-shelf" aria-label={`${maps[town].name} General Store`}>
      <header className="store-heading">
        <div><h2>{maps[town].name}</h2><p>New stock in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p></div>
        <div className="store-wallet"><Coins amount={character.coins} /><RecoveryMeters character={character} vitals={vitals} /></div>
      </header>
      <div className="store-tabs" role="group" aria-label="Trade">
        <button className="appearance-tab" aria-pressed={tab === 'buy'} onClick={() => setTab('buy')}>Buy</button>
        <button className="appearance-tab" aria-pressed={tab === 'sell'} onClick={() => setTab('sell')}>Sell</button>
      </div>
      <div className="save-status" role={error ? 'alert' : 'status'}>{error ? <><span>{error}</span>{conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}</> : busy ? 'Saving trade…' : notice}</div>
      <ul className="shop-stock">
        {offers.map(({item, quantity, price}) => {
          const details = storeItemDetails(character, item)
          const held = itemCount(character, item)
          const gear = item.kind === 'weapon' || item.kind === 'armor'
          const disabled = locked || !quantity || !price || (tab === 'buy' && character.coins < price)
          const label = tab === 'buy' ? 'Buy' : 'Sell'
          const action = !quantity ? 'Sold out' : !price ? 'Equipped' : `${label} · ${price} ${price === 1 ? 'coin' : 'coins'}`
          return <li key={storeKey(item)} className="shop-item">
            <Icon kind={details.icon} />
            <div><h3>{details.name}</h3><p>{details.description}</p>
              <small>{tab === 'buy' ? `${quantity} in stock · ${held} carried` : `${held} carried${gear && held > 1 ? ` · ${held - 1} spare` : ''}`}</small>
            </div>
            <button className="button primary" disabled={disabled} aria-label={`${label} ${details.name}${price ? ` for ${price} ${price === 1 ? 'coin' : 'coins'}` : ''}`} onClick={() => trade(item)}>{action}</button>
          </li>
        })}
      </ul>
    </section>
  </main>
}
