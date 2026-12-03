// Optional, very soft chimes for MindGarden (Web Audio, no files). Off unless the person turns them on.
const KEY = 'careease.gardenSound'

export function gardenSoundOn(): boolean {
  return localStorage.getItem(KEY) === '1'
}

export function setGardenSound(on: boolean) {
  localStorage.setItem(KEY, on ? '1' : '0')
}

let ctx: AudioContext | null = null

/** A short rising chime: 'bloom' has three notes, 'reward' two, 'soft' one. */
export function chime(kind: 'bloom' | 'reward' | 'soft' = 'soft') {
  if (!gardenSoundOn()) return
  try {
    ctx = ctx ?? new AudioContext()
    const notes = kind === 'bloom' ? [523.25, 659.25, 783.99] : kind === 'reward' ? [587.33, 880] : [659.25]
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator()
      const g = ctx!.createGain()
      const t = ctx!.currentTime + i * 0.14
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.08, t + 0.03)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
      o.connect(g).connect(ctx!.destination)
      o.start(t)
      o.stop(t + 1)
    })
  } catch {
    // audio not available: stay silent
  }
}
