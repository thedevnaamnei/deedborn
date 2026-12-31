import { buyPotion, potionDescription, potions, type Character, type Potion, type PotionVendor } from './game'
import { Coins, Icon, RecoveryMeters, useRecoveredVitals } from './ui'

interface Props {
  character: Character
  vendor: PotionVendor
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onBuy: (character: Character, notice: string) => void
  onBack: () => void
  onInventory: () => void
  onReload: () => void
}

export function Apothecary({ character, vendor, busy, notice, error, conflict, onBuy, onBack, onInventory, onReload }: Props) {
  const vitals = useRecoveredVitals(character)
  const locked = busy || conflict

  function purchase(id: Potion) {
    const bought = buyPotion(character, vendor, id)
    if (bought !== character) onBuy(bought, `${potions[id].name} purchased · Saved`)
  }

  return <main className="apothecary-page interior page-width">
    <header className="page-heading">
      <div className="heading-actions"><button className="button quiet" disabled={locked} onClick={onBack}>‹ Town Map</button><h1>Apothecary</h1></div>
      <div className="heading-actions"><button className="button quiet" disabled={locked} onClick={onInventory}>Inventory</button></div>
    </header>
    <section className="paper apothecary-shelf" aria-label="Potion shop">
      <header className="apothecary-heading">
        <div><h2>{vendor.name}</h2><p>{vendor.greeting}</p></div>
        <div className="apothecary-wallet"><Coins amount={character.coins} /><RecoveryMeters character={character} vitals={vitals} /></div>
      </header>
      <div className="save-status" role={error ? 'alert' : 'status'}>{error ? <><span>{error}</span>{conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}</> : busy ? 'Saving purchase…' : notice}</div>
      <ul className="shop-stock">
        {vendor.stock.map(id => {
          const potion = potions[id]
          return <li key={id} className="shop-potion">
            <Icon kind={potion.icon} />
            <div><h3>{potion.name}</h3><p>{potionDescription(id)}</p><small>{character.potions[id]} carried</small></div>
            <button className="button primary" disabled={locked || character.coins < potion.price} aria-label={`Buy ${potion.name} for ${potion.price} coins`} onClick={() => purchase(id)}>Buy · {potion.price} coins</button>
          </li>
        })}
      </ul>
    </section>
  </main>
}
