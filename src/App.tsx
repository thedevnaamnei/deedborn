import { useEffect, useRef, useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { Battle, type RewardState } from './Battle'
import { Camp } from './Camp'
import { Creator } from './Creator'
import { clearing, loadBattleArt } from './art'
import { CAMP_NAME, claimHunt, type Character } from './game'
import { readSave, SaveConflict, writeSave, type SaveRecord } from './saves'

type Screen = 'title' | 'startup' | 'menu' | 'creator' | 'loading' | 'camp' | 'hunt'
type GameLaunch = { kind: 'new'; character: Character; expectedRevision: number | null } | { kind: 'load' }

function minimumLoadTime() {
  return new Promise(resolve => window.setTimeout(resolve, 320))
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.'
}

export function App() {
  const [screen, setScreen] = useState<Screen>('title')
  const [save, setSave] = useState<SaveRecord | null>(null)
  const [launch, setLaunch] = useState<GameLaunch | null>(null)
  const [hunt, setHunt] = useState<Character | null>(null)
  const [reward, setReward] = useState<RewardState>('idle')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const operation = useRef(false)

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('main h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [screen])

  async function enterMenu() {
    if (operation.current) return
    operation.current = true
    setError('')
    setConflict(false)
    setScreen('startup')
    try {
      const [record] = await Promise.all([readSave(), minimumLoadTime()])
      setSave(record)
      setScreen('menu')
    } catch (error) {
      setError(errorText(error))
    } finally {
      operation.current = false
    }
  }

  async function launchGame(next: GameLaunch) {
    if (operation.current) return
    operation.current = true
    setError('')
    setConflict(false)
    setLaunch(next)
    setScreen('loading')
    try {
      if (next.kind === 'new') {
        await Promise.all([loadBattleArt(), minimumLoadTime()])
        setSave(await writeSave(next.character, next.expectedRevision))
      } else {
        const [record] = await Promise.all([readSave(), loadBattleArt(), minimumLoadTime()])
        if (!record) throw new Error('There is no local game to load.')
        setSave(record)
      }
      setNotice(next.kind === 'new' ? 'Character created · Saved' : 'Camp checkpoint loaded')
      setScreen('camp')
    } catch (error) {
      setError(errorText(error))
      setConflict(error instanceof SaveConflict)
    } finally {
      operation.current = false
    }
  }

  async function persist(character: Character, message: string, exit = false) {
    if (operation.current || !save) return
    operation.current = true
    setSaving(true)
    setError('')
    try {
      setSave(await writeSave(character, save.revision))
      setNotice(message)
      if (exit) setScreen('menu')
    } catch (error) {
      setError(errorText(error))
      setConflict(error instanceof SaveConflict)
    } finally {
      operation.current = false
      setSaving(false)
    }
  }

  async function saveReward() {
    if (operation.current || !hunt || !save || reward === 'saved') return
    operation.current = true
    setReward('saving')
    setError('')
    try {
      const character = claimHunt(hunt)
      setSave(await writeSave(character, save.revision))
      setNotice(character.level > hunt.level ? `Level ${character.level} reached · +1 skill point · Saved` : 'Hunt reward collected · Saved')
      setReward('saved')
    } catch (error) {
      setError(errorText(error))
      setConflict(error instanceof SaveConflict)
      setReward('error')
    } finally {
      operation.current = false
    }
  }

  if (screen === 'title') return <main className="title-screen" style={{ backgroundImage: `linear-gradient(#19271f52, #121b15df), url(${clearing})` }}>
    <section className="title-sheet">
      <p className="eyebrow">The Road to Ashford</p>
      <h1>Deedborn</h1>
      <p className="title-copy">A turn-based medieval RPG</p>
      <button className="button primary title-enter" onClick={enterMenu}>Enter <span aria-hidden="true">›</span></button>
    </section>
    <footer className="title-footer"><span>Playable demo</span><a href="https://github.com/thedevnaamnei/deedborn/blob/main/docs/first-demo.md">Demo plan ↗</a></footer>
  </main>

  if (screen === 'startup') return <Loading title="Opening Deedborn" status="Checking local saves…" error={error} onRetry={enterMenu} onBack={() => setScreen('title')} />

  if (screen === 'loading' && launch) return <Loading title="The road ahead" status={`Preparing ${CAMP_NAME}…`} error={error}
    character={launch.kind === 'new' ? launch.character : save?.character} onRetry={conflict ? undefined : () => launchGame(launch)} onBack={enterMenu} />

  if (screen === 'menu') return <main className="menu-screen" style={{ backgroundImage: `linear-gradient(#1b2b2180, #172018e8), url(${clearing})` }}>
    <section className="menu-sheet paper">
      <p className="eyebrow">The Road to Ashford</p>
      <h1>Deedborn</h1>
      <div className="menu-actions">
        <button className="button primary" onClick={() => save ? setConfirmNew(true) : setScreen('creator')}>New Game <span aria-hidden="true">›</span></button>
        <button className="button" disabled={!save} onClick={() => launchGame({ kind: 'load' })}>Load Game <span aria-hidden="true">›</span></button>
        <p className="save-summary">{save ? `${save.character.name} · Level ${save.character.level} · ${CAMP_NAME}` : 'No saved game'}</p>
        <button className="button menu-exit" onClick={() => setScreen('title')}>Exit</button>
      </div>
    </section>
    {confirmNew && <ReplaceDialog onCancel={() => setConfirmNew(false)} onConfirm={() => { setConfirmNew(false); setScreen('creator') }} />}
  </main>

  if (screen === 'creator') return <Creator onBack={() => setScreen('menu')} onCreate={character => launchGame({ kind: 'new', character, expectedRevision: save?.revision ?? null })} />

  if (screen === 'hunt' && hunt) return <Battle character={hunt} reward={reward} error={error} conflict={conflict} onVictory={saveReward}
    onLeave={() => { setScreen('camp'); setHunt(null) }} onReload={enterMenu} />

  if (save) return <Camp character={save.character} busy={saving} notice={notice} error={error} conflict={conflict}
    onChange={(character, message) => persist(character, message)} onSave={exit => persist(save.character, 'Progress saved', exit)} onReload={enterMenu}
    onHunt={() => { setHunt(save.character); setError(''); setReward('idle'); setScreen('hunt') }} />

  return null
}

function Loading({ title, status, error, character, onRetry, onBack }: { title: string; status: string; error: string; character?: Character; onRetry?: () => void; onBack: () => void }) {
  return <main className="loading-screen">
    <section className="paper travel-card">
      {character ? <AvatarArt avatar={character.avatar} weapon={character.equipped} className="loading-avatar" /> : <div className="seal" aria-hidden="true">D</div>}
      <h1>{title}</h1>
      {error ? <><p role="alert">{error}</p><div className="center-actions"><button className="button" onClick={onBack}>Back</button>{onRetry && <button className="button primary" onClick={onRetry}>Retry</button>}</div></>
        : <><p role="status">{status}</p><div className="loading-track" aria-hidden="true"><i /></div></>}
    </section>
  </main>
}

function ReplaceDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="paper replace-dialog" aria-labelledby="replace-title" onCancel={event => { event.preventDefault(); onCancel() }}>
    <h2 id="replace-title">Start a new game?</h2>
    <p>Your current save will be replaced when the new character reaches camp.</p>
    <div className="center-actions"><button className="button" autoFocus onClick={onCancel}>Cancel</button><button className="button primary" onClick={onConfirm}>Create a New Character</button></div>
  </dialog>
}
