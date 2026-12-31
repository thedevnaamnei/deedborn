import { useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { createCharacter, defaultAvatar, faces, hairstyles, hairColors, skinColors, type Avatar, type Character } from './game'

export function Creator({ onBack, onCreate }: { onBack: () => void; onCreate: (character: Character) => void }) {
  const [avatar, setAvatar] = useState(defaultAvatar)
  const [name, setName] = useState('')
  const [tab, setTab] = useState<'face' | 'hair'>('face')
  const choices = tab === 'face' ? faces : hairstyles

  function choose<K extends keyof Avatar>(key: K, value: Avatar[K]) {
    setAvatar(previous => ({ ...previous, [key]: value }))
  }

  return <main className="interior creator page-width">
    <header className="page-heading">
      <button className="button quiet" onClick={onBack}>‹ Back</button>
      <h1>Create your character</h1>
    </header>
    <div className="creator-layout">
      <aside className="portrait-panel">
        <div className="portrait-circle" />
        <AvatarArt avatar={avatar} weapon="sword" className="creator-avatar" />
        <div className="portrait-label"><strong>{name.trim() || 'Your character'}</strong><span>Level 1</span></div>
      </aside>
      <form className="paper creator-form" onSubmit={event => {
        event.preventDefault()
        if (name.trim()) onCreate(createCharacter(name, avatar))
      }}>
        <label className="field-label" htmlFor="character-name">Character name</label>
        <input id="character-name" className="text-input" value={name} maxLength={24} placeholder="Enter a name" onChange={event => setName(event.target.value)} required autoComplete="off" />

        <div className="body-picker" role="group" aria-label="Body preset">
          <span className="field-label">Body preset</span>
          <button type="button" className="choice" aria-pressed={avatar.body === 'male'} onClick={() => choose('body', 'male')}>Male</button>
          <button type="button" className="choice" aria-pressed={avatar.body === 'female'} onClick={() => choose('body', 'female')}>Female</button>
        </div>

        <div className="appearance-tabs" role="group" aria-label="Appearance categories">
          <button type="button" className="appearance-tab" aria-pressed={tab === 'face'} onClick={() => setTab('face')}>Face</button>
          <button type="button" className="appearance-tab" aria-pressed={tab === 'hair'} onClick={() => setTab('hair')}>Hairstyle</button>
        </div>
        <div className="appearance-grid" role="group" aria-label={tab === 'face' ? 'Face choices' : 'Hairstyle choices'}>
          {choices.map((label, index) => <button key={label} type="button" className="appearance-option" aria-pressed={avatar[tab] === index} onClick={() => choose(tab, index)}>
            <AvatarArt avatar={{ ...avatar, [tab]: index }} thumbnail />
            <span>{label}</span>
          </button>)}
        </div>

        <div className="palettes">
          <Palette label="Skin tone" colors={skinColors} selected={avatar.skin} onSelect={index => choose('skin', index)} />
          <Palette label="Hair color" colors={hairColors} selected={avatar.hairColor} onSelect={index => choose('hairColor', index)} />
        </div>
        <div className="form-actions"><button className="button primary" disabled={!name.trim()}>Create Character <span aria-hidden="true">›</span></button></div>
      </form>
    </div>
  </main>
}

function Palette({ label, colors, selected, onSelect }: { label: string; colors: string[]; selected: number; onSelect: (index: number) => void }) {
  return <div className="palette" role="group" aria-label={label}>
    <span className="field-label">{label}</span>
    <div className="swatches">
      {colors.map((color, index) => <button type="button" className="swatch" key={color} aria-label={`${label} ${index + 1}`} aria-pressed={selected === index} style={{ backgroundColor: color }} onClick={() => onSelect(index)} />)}
    </div>
  </div>
}
