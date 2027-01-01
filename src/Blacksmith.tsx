import { useState } from 'react'
import { blacksmithBreakage, blacksmiths, fitsMold, forgeMaterialIds, forgeMaterials, forgeOdds, materialRarities, moldFor, moldIds, type ForgeMaterial, type ForgeMix, type MoldId } from './forge-data'
import { canForge } from './forge'
import { qualities, type Character, type Stats } from './game'
import { maps, type TownId } from './world-data'

interface Props {
  town: TownId
  character: Character
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onForge: (mold: MoldId, mix: ForgeMix, special: ForgeMaterial | null) => void
  onBack: () => void
  onInventory: () => void
  onReload: () => void
}

const statLabels: Record<keyof Stats, string> = {
  power: 'Attack Power', armor: 'Armor', health: 'Max Health', mana: 'Max Mana', critChance: '% Crit Chance', critDamage: '% Crit Damage',
}

function bonuses(stats: Partial<Stats>) {
  return (Object.keys(stats) as (keyof Stats)[]).map(stat => `+${stats[stat]}${statLabels[stat].startsWith('%') ? '' : ' '}${statLabels[stat]}`).join(' · ')
}

export function Blacksmith({ town, character, busy, notice, error, conflict, onForge, onBack, onInventory, onReload }: Props) {
  const availableMolds = moldIds.filter(id => moldFor(id).town === town)
  const [mold, setMold] = useState(availableMolds[0])
  const [primary, setPrimary] = useState<ForgeMaterial | ''>('')
  const [secondary, setSecondary] = useState<ForgeMaterial | ''>('')
  const [special, setSpecial] = useState<ForgeMaterial | ''>('')
  const mix: ForgeMix | null = primary && secondary ? [primary, secondary] : null
  const locked = busy || conflict
  const ready = mix && canForge(character, mold, mix, special || null)
  const pattern = moldFor(mold)
  const breakage = blacksmithBreakage(town)
  const odds = mix ? forgeOdds(town, mix) : null
  const held = (id: ForgeMaterial) => character.forgeMaterials[id] ?? 0
  const specialIds = forgeMaterialIds.filter(id => forgeMaterials[id].family === 'special' && held(id) > 0)

  function options(slot: 0 | 1) {
    return forgeMaterialIds.filter(id => fitsMold(mold, slot, id)).map(id => {
      const material = forgeMaterials[id]
      return <option key={id} value={id} disabled={!held(id)}>{material.name} · {materialRarities[material.rarity]} · {held(id)} carried</option>
    })
  }

  return <main className="interior page-width">
    <header className="page-heading">
      <div className="heading-actions"><button className="button quiet" onClick={onBack} disabled={locked}>‹ Town Map</button><h1>Blacksmith</h1></div>
      <button className="button quiet" onClick={onInventory} disabled={locked}>Inventory</button>
    </header>
    <section className="paper store-shelf forge-bench" aria-label="Forge equipment">
      <header className="store-heading">
        <div><h2>{blacksmiths[town].name} of {maps[town].name}</h2><p>Choose a mold and two Forging Materials. Dungeon encounters provide materials.</p></div>
      </header>
      <div className="forge-layout">
        <form onSubmit={event => {
          event.preventDefault()
          if (mix && ready && !locked) onForge(mold, mix, special || null)
        }}>
          <label>Mold<select className="text-input" value={mold} disabled={locked} onChange={event => {
            setMold(event.target.value as MoldId)
            setPrimary('')
            setSecondary('')
          }}>{availableMolds.map(id => <option key={id} value={id}>{moldFor(id).name} · Lv. {moldFor(id).level}</option>)}</select></label>
          <label>Primary Forging Material<select className="text-input" value={primary} disabled={locked} onChange={event => setPrimary(event.target.value as ForgeMaterial | '')}>
            <option value="">Choose {pattern.families[0].join(' or ')}</option>{options(0)}
          </select></label>
          <label>Secondary Forging Material<select className="text-input" value={secondary} disabled={locked} onChange={event => setSecondary(event.target.value as ForgeMaterial | '')}>
            <option value="">Choose {pattern.families[1].join(' or ')}</option>{options(1)}
          </select></label>
          <label>Special Forging Material <small>(optional)</small><select className="text-input" value={special} disabled={locked} onChange={event => setSpecial(event.target.value as ForgeMaterial | '')}>
            <option value="">None</option>{specialIds.map(id => <option key={id} value={id}>{forgeMaterials[id].name} · {held(id)} carried</option>)}
          </select></label>
          {special && <p>On success, guarantees {bonuses(forgeMaterials[special].stats)}.</p>}
          <button className="button primary" disabled={locked || !ready}>Forge Item</button>
        </form>
        <aside className="forge-preview" aria-label="Forge odds">
          <h3>{pattern.name}</h3><p>Level {pattern.level} · {pattern.kind === 'weapon' ? 'Weapon' : 'Armor'}</p>
          <p>{breakage}% chance of breakage. Every attempt consumes the selected materials.</p>
          {odds ? <dl>{odds.map(({outcome, percent}) =>
            outcome === 'breakage' ? null : <div key={outcome}><dt>{qualities[outcome].name}</dt><dd>{Number(percent.toFixed(2))}%</dd></div>)}</dl>
            : <p>Select both materials to see the quality odds.</p>}
        </aside>
      </div>
      <div className="save-status" role={error ? 'alert' : 'status'}>
        {error || (busy ? 'Saving forging result…' : notice)}
        {conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}
      </div>
    </section>
  </main>
}
