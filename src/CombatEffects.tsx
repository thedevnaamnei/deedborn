import { isPotion, potions, type Action, type WeaponStyle } from './game'

export type CombatCue = 'blade' | 'cleave' | 'thrust' | 'arrow' | 'arcane' | 'ember' | 'brace' | 'bash' | 'trip' | 'mend' | 'health' | 'mana' | 'tonic' | 'enemy' | 'block' | 'enemy-guard'

export function combatCue(action: Action, weapon: WeaponStyle): CombatCue {
  if (isPotion(action)) {
    const kind = potions[action].effect.kind
    return kind === 'health' || kind === 'mana' ? kind : 'tonic'
  }
  if (action === 'cast' || action === 'offhandCast') return 'arcane'
  if (action === 'kindle') return 'ember'
  if (action !== 'strike' && action !== 'offhandStrike') return action
  switch (weapon) {
    case 'spear': return 'thrust'
    case 'bow': return 'arrow'
    case 'staff': case 'tome': return 'arcane'
    case 'axe': case 'club': case 'maul': return 'cleave'
    default: return 'blade'
  }
}

export function CombatEffect({ cue }: { cue: CombatCue }) {
  return <div className={`combat-effect fx-${cue}`} data-combat-effect={cue} aria-hidden="true">
    <span className="fx-trail" />
    <span className="fx-impact"><i /><i /><i /><i /><i /></span>
  </div>
}
