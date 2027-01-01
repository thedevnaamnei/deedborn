import { useState } from 'react'
import forgeInterior from '../assets/forge-interior.webp'
import { blacksmithBreakage, blacksmiths, fitsMold, forgeMaterialIds, forgeMaterialLimits, forgeMaterials, forgeOdds, forgePatternIds, materialRarities, moldFor, validForgeQuantities, type ForgeMaterial, type ForgeMix, type ForgePatternId, type ForgeQuantities } from './forge-data'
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
  onForge: (mold: ForgePatternId, mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) => void
  onBack: () => void
  onInventory: () => void
  onReload: () => void
}

const statLabels: Record<keyof Stats, string> = {
  power: 'Attack Power', armor: 'Armor', health: 'Max Health', mana: 'Max Mana', critChance: '% Crit Chance', critDamage: '% Crit Damage',
}

function bonuses(stats: Partial<Stats>) {
  return (Object.keys(stats) as (keyof Stats)[]).map(stat => {
    const label = statLabels[stat]
    return `+${stats[stat]}${label.startsWith('%') ? '' : ' '}${label}`
  }).join(' · ')
}

type ForgeSlot = 0 | 1 | 2
type ForgeIcon = ForgePatternId | 'metal' | 'wood' | 'fiber' | 'special'

function ItemArt({ icon }: { icon: ForgeIcon }) {
  return <span className={`forge-icon forge-icon-${icon}`} aria-hidden="true" />
}

export function Blacksmith({ town, character, busy, notice, error, conflict, onForge, onBack, onInventory, onReload }: Props) {
  const [mold, setMold] = useState<ForgePatternId>('swordShield')
  const [primary, setPrimary] = useState<ForgeMaterial | null>(null)
  const [secondary, setSecondary] = useState<ForgeMaterial | null>(null)
  const [special, setSpecial] = useState<ForgeMaterial | null>(null)
  const [quantities, setQuantities] = useState<ForgeQuantities>([1, 1])
  const [slot, setSlot] = useState<ForgeSlot>(0)
  const pattern = moldFor(mold)
  const smith = blacksmiths[town]
  const limits = forgeMaterialLimits(town)
  const locked = busy || conflict
  const mix: ForgeMix | null = primary && secondary ? [primary, secondary] : null
  const total = (primary ? quantities[0] : 0) + (secondary ? quantities[1] : 0)
  const odds = mix && validForgeQuantities(town, quantities) ? forgeOdds(town, mix, quantities) : null
  const ready = mix && canForge(character, mold, mix, quantities, special)
  const held = (id: ForgeMaterial) => character.forgeMaterials[id] ?? 0
  const slots = [primary, secondary, special] as const
  const selected = slots[slot]
  const choices = forgeMaterialIds.filter(id => held(id) > 0 &&
    (slot === 2 ? forgeMaterials[id].family === 'special' : fitsMold(mold, slot, id)))
  const label = slot === 2 ? 'Special forging material' : `Choose ${pattern.families[slot].join(' or ')}`
  const slotLabels = ['Primary', 'Secondary', 'Special'] as const

  function selectMold(id: ForgePatternId) {
    if (id === mold) return
    setMold(id)
    setPrimary(null)
    setSecondary(null)
    setQuantities([1, 1])
    setSlot(0)
  }

  function selectMaterial(id: ForgeMaterial) {
    if (slot === 2) {
      setSpecial(id)
    } else if (slot === 0 && id !== primary) {
      setPrimary(id)
      setQuantities([1, quantities[1]])
    } else if (slot === 1 && id !== secondary) {
      setSecondary(id)
      setQuantities([quantities[0], 1])
    }
  }

  function changeQuantity(nextSlot: 0 | 1, delta: number) {
    const next = quantities[nextSlot] + delta
    const id = slots[nextSlot]
    if (id && next >= 1 && next <= held(id) && total + delta <= limits.max) {
      setQuantities(nextSlot === 0 ? [next, quantities[1]] : [quantities[0], next])
    }
  }

  return <main className="forge-room" style={{ backgroundImage: `linear-gradient(90deg, #1c150fc2, #1c150f25 74%), url(${forgeInterior})` }}>
    <div className="forge-shell">
      <header className="forge-heading">
        <button className="button quiet" onClick={onBack} disabled={locked}>‹ Town Map</button>
        <div className="forge-sign">
          <h1>Blacksmith</h1>
          <p>{smith.name} of {maps[town].name}</p>
        </div>
        <button className="button quiet" onClick={onInventory} disabled={locked}>Inventory</button>
      </header>
      <div className="forge-workbench">
        <section className="forge-tray" aria-label="Equipment molds">
          <h2>Molds</h2>
          <div className="forge-molds">
            {forgePatternIds.map(id => <button key={id} type="button" className="forge-piece" aria-pressed={mold === id}
              onClick={() => selectMold(id)} disabled={locked}>
              <ItemArt icon={id} /><strong>{id === 'spellTome' ? 'Tome' : moldFor(id).name}</strong>
            </button>)}
          </div>
        </section>
        <section className="forge-tray forge-recipe" aria-label="Forging materials">
          <div className="forge-tray-heading">
            <h2>Forging Materials</h2>
            <p>{total} loaded · {limits.min}–{limits.max} required</p>
          </div>
          <div className="forge-slots" aria-label="Material slots">
            {([0, 1, 2] as const).map(index => {
              const id = slots[index]
              const family = id ? forgeMaterials[id].family : index === 2 ? 'special' : pattern.families[index][0]
              return <button key={index} className="forge-piece forge-slot" type="button" aria-pressed={slot === index}
                aria-label={`${slotLabels[index]} material${id ? `: ${forgeMaterials[id].name}` : ''}`}
                onClick={() => setSlot(index)} disabled={locked}>
                <small>{slotLabels[index]}{index === 2 && ' · Optional'}</small>
                <ItemArt icon={family} />
                <strong>{id ? forgeMaterials[id].name : index === 2 ? 'Empty' : pattern.families[index].join(' or ')}</strong>
                {id && <span className="forge-count">×{index === 2 ? 1 : quantities[index]}</span>}
              </button>
            })}
          </div>
          <div className="forge-choice-heading">
            <h3>{label}</h3>
            {slot !== 2 && selected && <div className="forge-stepper" aria-label="Material quantity">
              <button type="button" className="button small" aria-label="Use one fewer" disabled={locked || quantities[slot] <= 1} onClick={() => changeQuantity(slot, -1)}>−</button>
              <output aria-label="Quantity selected">{quantities[slot]}</output>
              <button type="button" className="button small" aria-label="Use one more" disabled={locked || quantities[slot] >= held(selected) || total >= limits.max} onClick={() => changeQuantity(slot, 1)}>+</button>
            </div>}
            {slot === 2 && special && <button className="button small" type="button" disabled={locked} onClick={() => setSpecial(null)}>Remove</button>}
          </div>
          {choices.length > 0 ? <div className="forge-materials">
            {choices.map(id => <button key={id} className="forge-piece forge-material" type="button" aria-pressed={selected === id}
              onClick={() => selectMaterial(id)} disabled={locked}>
              <ItemArt icon={forgeMaterials[id].family} />
              <strong>{forgeMaterials[id].name}</strong><small>{materialRarities[forgeMaterials[id].rarity]} · {held(id)} carried</small>
            </button>)}
          </div> : <p className="forge-empty">None carried. {slot === 2 ? 'Special materials can drop from dungeon bosses and field wanderers.' : 'Find forging materials in dungeons.'}</p>}
          {special && <p className="forge-bonus">On success, {forgeMaterials[special].name} adds {bonuses(forgeMaterials[special].stats)}.</p>}
        </section>
        <aside className="forge-tray forge-result" aria-label="Forge result and quality odds">
          <ItemArt icon={mold} />
          <h2>{pattern.name}</h2>
          <p>Rolls Lv. {smith.levels.join('–')} in {maps[town].name}</p>
          <p className="forge-breakage">{blacksmithBreakage(town)}% breakage · Materials are spent on every attempt</p>
          {odds ? <dl>{odds.filter(entry => entry.outcome !== 'breakage').map(({ outcome, percent }) =>
            <div key={outcome}><dt>{qualities[outcome as keyof typeof qualities].name}</dt><dd>{Number(percent.toFixed(2))}%</dd></div>)}</dl>
            : <p>Load both materials and reach the required quantity to see the quality odds.</p>}
          <button className="button primary forge-strike" type="button" disabled={locked || !ready}
            onClick={() => { if (mix && ready) onForge(mold, mix, quantities, special) }}>Forge Item</button>
          <div className="forge-status" role={error ? 'alert' : 'status'}>
            {error || (busy ? 'Saving forging result…' : notice)}
            {conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}
          </div>
        </aside>
      </div>
    </div>
  </main>
}
