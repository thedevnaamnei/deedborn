import { useState } from 'react'
import forgeInterior from '../assets/forge-interior.webp'
import { blacksmithBreakage, blacksmiths, craftableMolds, fitsMold, forgeMaterialIds, forgeMaterialLimits, forgeMaterials, forgeOdds, materialRarities, moldFor, validForgeQuantities, type ForgeMaterial, type ForgeMix, type ForgePatternId, type ForgeQuantities } from './forge-data'
import { canForge, canRestore } from './forge'
import { expeditionRoutes, relicForms, restorationCost, restorationForms, restoredRelic } from './expeditions'
import type { RelicTrait } from './equipment'
import { qualities, type Character, type Stats } from './game'
import { maps, type DungeonId, type TownId } from './world-data'
import { Icon } from './ui'

interface Props {
  town: TownId
  character: Character
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onForge: (mold: ForgePatternId, mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) => void
  onRestore: (relic: DungeonId, trait: RelicTrait) => void
  onBack: () => void
  onInventory: () => void
  onReload: () => void
}

const statLabels: Record<keyof Stats, string> = {
  power: 'Attack Power', armor: 'Armor', health: 'Max Health', mana: 'Max Mana', critChance: '% Crit Chance', critDamage: '% Crit Damage',
}

function bonuses(stats: Partial<Stats>) {
  return (Object.keys(stats) as (keyof Stats)[]).filter(stat => stats[stat]).map(stat => {
    const label = statLabels[stat]
    return `+${stats[stat]}${label.startsWith('%') ? '' : ' '}${label}`
  }).join(' · ')
}

type ForgeSlot = 0 | 1 | 2
type ForgeIcon = ForgePatternId | 'metal' | 'wood' | 'fiber' | 'special' | 'gem'

function ItemArt({ icon }: { icon: ForgeIcon }) {
  if (icon === 'shield' || icon === 'ring' || icon === 'necklace' || icon === 'earring') return <span className="forge-icon forge-equipment-icon"><Icon kind={icon} /></span>
  if (icon === 'gem') return <span className="forge-icon forge-equipment-icon"><Icon kind="scrap" /></span>
  if (icon === 'singleSword') return <span className="forge-icon forge-equipment-icon"><Icon kind="sword" /></span>
  return <span className={`forge-icon forge-icon-${icon}`} aria-hidden="true" />
}

export function Blacksmith({ town, character, busy, notice, error, conflict, onForge, onRestore, onBack, onInventory, onReload }: Props) {
  const [bench, setBench] = useState<'forge' | 'relics'>('forge')
  const damaged = (Object.keys(expeditionRoutes) as DungeonId[]).filter(id => character.relics[id] === 'damaged')
  const [selectedRelic, selectRelic] = useState<DungeonId>()
  const [selectedForm, setForm] = useState<RelicTrait>('warden')
  const relic = damaged.find(id => id === selectedRelic) ?? damaged[0]
  const forms = relic ? relicForms(relic) : []
  const form = forms.includes(selectedForm) ? selectedForm : forms[0]
  const [mold, setMold] = useState<ForgePatternId>('singleSword')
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
      <nav className="forge-modes" aria-label="Blacksmith workbench">
        <button type="button" className="button quiet" aria-pressed={bench === 'forge'} onClick={() => setBench('forge')}>Forge Gear</button>
        <button type="button" className="button quiet" aria-pressed={bench === 'relics'} onClick={() => setBench('relics')}>Restore Relics{damaged.length ? ` · ${damaged.length}` : ''}</button>
      </nav>
      {bench === 'relics' ? <section className="forge-tray relic-bench" aria-label="Relic restoration">
        <h2>Relic Restoration</h2>
        {!relic ? <p>Explore a side passage in a dungeon to recover a damaged relic.</p> : <>
          <div className="relic-list" aria-label="Damaged relics">
            {damaged.map(id => <button key={id} type="button" className="forge-piece" aria-pressed={id === relic} onClick={() => selectRelic(id)}>
              <ItemArt icon={expeditionRoutes[id].relicKind === 'tome' ? 'spellTome' : expeditionRoutes[id].relicKind} /><strong>{expeditionRoutes[id].relic}</strong><small>{maps[id].name}</small>
            </button>)}
          </div>
          <div className="relic-forms" role="group" aria-label="Restoration forms">
            {forms.map(trait => {
              const piece = restoredRelic(relic, trait)
              return <button key={trait} type="button" className="forge-piece" aria-pressed={trait === form} onClick={() => setForm(trait)}>
                <strong>{restorationForms[trait].name} · Lv. {piece.level}</strong><p>{piece.description}</p><small>{bonuses(piece.stats)}</small>
                <small>{restorationCost(relic, trait).map(([id, count]) => `${forgeMaterials[id].name} ${held(id)}/${count}`).join(' · ')}</small>
              </button>
            })}
          </div>
          <p>Restoration succeeds when the materials are available. Choose one permanent form.</p>
          <button type="button" className="button primary" disabled={locked || !canRestore(character, relic, form)} onClick={() => onRestore(relic, form)}>
            Restore · {restorationForms[form].name}
          </button>
        </>}
        <div className="forge-status" role={error ? 'alert' : 'status'}>{error || (busy ? 'Saving restoration…' : notice)}
          {conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}
        </div>
      </section> : <div className="forge-workbench">
        <section className="forge-tray" aria-label="Equipment molds">
          <h2>Molds</h2>
          <div className="forge-molds">
            {craftableMolds.map(id => <button key={id} type="button" className="forge-piece" aria-pressed={mold === id}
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
          {odds && !ready && <p className="forge-breakage">You need more of the selected material.</p>}
          <button className="button primary forge-strike" type="button" disabled={locked || !ready}
            onClick={() => { if (mix && ready) onForge(mold, mix, quantities, special) }}>Forge Item</button>
          <div className="forge-status" role={error ? 'alert' : 'status'}>
            {error || (busy ? 'Saving forging result…' : notice)}
            {conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}
          </div>
        </aside>
      </div>}
    </div>
  </main>
}
