import { useSyncExternalStore } from 'react'
import type { CombatCue } from './CombatEffects'
import { maps, type Encounter, type MapId } from './world-data'
import hearth from '../assets/audio/ashford-hearth.mp3'
import road from '../assets/audio/road-ward.mp3'
import crossing from '../assets/audio/hold-the-crossing.mp3'
import market from '../assets/audio/lantern-market.mp3'
import ferries from '../assets/audio/reeds-and-ferries.mp3'
import winter from '../assets/audio/winter-beacon.mp3'
import salt from '../assets/audio/road-of-salt.mp3'
import wardstones from '../assets/audio/beneath-the-wardstones.mp3'
import cinders from '../assets/audio/iron-and-cinders.mp3'
import witness from '../assets/audio/the-witness-mark.mp3'
import marshal from '../assets/audio/marshal-at-the-gate.mp3'
import charter from '../assets/audio/the-road-charter.mp3'
import blade from '../assets/audio/blade.wav'
import thrust from '../assets/audio/thrust.wav'
import arrow from '../assets/audio/arrow.wav'
import shield from '../assets/audio/shield.wav'
import arcane from '../assets/audio/arcane.wav'
import ember from '../assets/audio/ember.wav'
import mend from '../assets/audio/mend.wav'
import potion from '../assets/audio/potion.wav'

const tracks = { hearth, road, crossing, market, ferries, winter, salt, wardstones, cinders, witness, marshal, charter }
type Music = keyof typeof tracks
const regionalMusic: Partial<Record<MapId, Music>> = {
  blackfen: 'ferries', redwater: 'ferries', 'reed-basin': 'ferries',
  whitepine: 'winter', glacier: 'winter', crown: 'winter', 'old-border': 'winter', 'high-moor': 'winter',
  cinder: 'salt', glasswaste: 'salt', citadel: 'salt', 'salt-road': 'salt', 'beacon-road': 'salt', 'beacon-ridge': 'salt', 'last-causeway': 'salt',
}

export function mapMusic(id: MapId): Music {
  const map = maps[id]
  if (map.kind === 'dungeon') return 'wardstones'
  if (map.kind === 'town') return id === 'ashford' ? 'hearth' : 'market'
  return regionalMusic[id] ?? 'road'
}

export function battleMusic(encounter: Encounter): Music {
  return encounter.enemy === 'vale' ? 'marshal' : encounter.bossReward ? 'cinders' : 'crossing'
}

const musicLevel = .26
const effects: Record<CombatCue, string> = { blade, cleave: blade, thrust, arrow, arcane, ember, brace: shield, bash: shield, trip: thrust,
  mend, health: potion, mana: potion, tonic: potion, enemy: blade, block: shield, 'enemy-guard': shield }
const levels: Partial<Record<CombatCue, number>> = { brace: .25, block: .72, enemy: .56, cleave: .71, mend: .54 }
const preferenceKey = 'deedborn-audio-muted'

function getInitialMute() {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(preferenceKey) === 'true' } catch { return false }
}

let muted = getInitialMute()
let audioStarted = false
let currentTrack: Music = 'hearth'
let loadedTrack: Music | undefined
let player: HTMLAudioElement | undefined
let context: AudioContext | undefined
let effectVolume: GainNode | undefined
let musicFade = 0
const buffers = new Map<string, Promise<AudioBuffer>>()
const playheads: Partial<Record<Music, number>> = {}
const listeners = new Set<() => void>()

function fadeMusic(audio: HTMLAudioElement, volume: number, duration: number, onEnd?: () => void) {
  cancelAnimationFrame(musicFade)
  const start = performance.now()
  const previous = audio.volume
  const frame = (now: number) => {
    const fraction = Math.min(1, Math.max(0, (now - start) / duration))
    audio.volume = previous + (volume - previous) * fraction
    if (fraction < 1) musicFade = requestAnimationFrame(frame)
    else onEnd?.()
  }
  musicFade = requestAnimationFrame(frame)
}

function reflectMusic() {
  if (!audioStarted) return
  if (!player) {
    player = Object.assign(new Audio(), { preload: 'auto', volume: 0 })
    player.onloadedmetadata = () => {
      if (!player || !loadedTrack) return
      const position = playheads[loadedTrack] ?? 0
      if (position > 0 && position < player.duration - .4) player.currentTime = position
    }
    player.onended = () => { if (currentTrack === 'charter') setGameMusic('hearth') }
  }
  const audio = player
  cancelAnimationFrame(musicFade)
  if (muted) { audio.pause(); return }

  function startCurrent() {
    if (muted) return
    const track = currentTrack
    if (loadedTrack !== track) {
      if (loadedTrack && loadedTrack !== 'charter' && audio.readyState >= 1) playheads[loadedTrack] = audio.currentTime
      loadedTrack = track
      audio.volume = 0
      audio.loop = track !== 'charter'
      audio.src = tracks[track]
    }
    void audio.play().then(() => {
      if (!muted && currentTrack === track) fadeMusic(audio, musicLevel, 280)
    }).catch(() => undefined)
  }

  if (loadedTrack !== currentTrack && !audio.paused && !audio.ended) fadeMusic(audio, 0, 160, startCurrent)
  else startCurrent()
}

function bufferFor(url: string) {
  const ready = buffers.get(url)
  if (ready) return ready
  const audioContext = context!
  const pending = fetch(url).then(response => {
    if (!response.ok) throw new Error('Sound could not be loaded')
    return response.arrayBuffer()
  }).then(data => audioContext.decodeAudioData(data)).catch(error => { buffers.delete(url); throw error })
  buffers.set(url, pending)
  return pending
}

export function startGameAudio() {
  audioStarted = true
  if (muted) return
  reflectMusic()
  if (typeof AudioContext === 'undefined') return
  if (!context) {
    try { context = new AudioContext() } catch { return }
    effectVolume = context.createGain()
    effectVolume.gain.value = .65
    effectVolume.connect(context.destination)
    for (const url of new Set(Object.values(effects))) void bufferFor(url).catch(() => undefined)
  }
  if (effectVolume) effectVolume.gain.value = .65
  if (context.state === 'suspended') void context.resume().catch(() => undefined)
}

export function setGameMusic(track: Music) {
  if (track === currentTrack) return
  currentTrack = track
  reflectMusic()
}

export function playCombatSound(cue: CombatCue) {
  if (muted || !context || !effectVolume) return
  const audioContext = context
  const destination = effectVolume
  void bufferFor(effects[cue]).then(buffer => {
    if (muted || audioContext.state !== 'running') return
    const sample = audioContext.createBufferSource()
    const gain = audioContext.createGain()
    gain.gain.value = levels[cue] ?? .62
    sample.buffer = buffer
    if (cue === 'cleave' || cue === 'enemy') sample.playbackRate.value = .79
    if (cue === 'mana') sample.playbackRate.value = 1.2
    sample.connect(gain).connect(destination)
    sample.onended = () => { sample.disconnect(); gain.disconnect() }
    sample.start()
  }).catch(() => undefined)
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener) }

export function AudioToggle() {
  const isMuted = useSyncExternalStore(subscribe, () => muted)
  return <button className="button quiet audio-toggle" type="button" aria-label={isMuted ? 'Unmute game audio' : 'Mute game audio'}
    title={isMuted ? 'Unmute game audio' : 'Mute game audio'} onClick={() => {
      muted = !muted
      try { localStorage.setItem(preferenceKey, String(muted)) } catch { /* Keep the preference for this session. */ }
      if (muted) {
        cancelAnimationFrame(musicFade)
        player?.pause()
        if (effectVolume) effectVolume.gain.value = 0
      } else startGameAudio()
      listeners.forEach(listener => listener())
    }}><span aria-hidden="true">{isMuted ? '♪×' : '♪'}</span></button>
}
