export interface TankBlipPlayer {
  unlock: () => Promise<void>
  blip: () => void
  setMuted: (muted: boolean) => void
  dispose: () => void
}

const BLIP_FREQ_HZ = 640
const BLIP_PEAK_GAIN = 0.04
const BLIP_DURATION_S = 0.12

export function createTankBlip(): TankBlipPlayer {
  let ctx: AudioContext | null = null
  let muted = false
  let disposed = false

  const getContext = (): AudioContext | null => {
    if (disposed || typeof window === 'undefined') return null
    if (ctx) return ctx
    const Ctor = window.AudioContext
    if (!Ctor) return null
    try {
      ctx = new Ctor()
    } catch {
      ctx = null
    }
    return ctx
  }

  const unlock = async () => {
    const audioCtx = getContext()
    if (!audioCtx || audioCtx.state !== 'suspended') return
    try {
      await audioCtx.resume()
    } catch {
      // Ignore autoplay restriction errors
    }
  }

  const playBlip = (audioCtx: AudioContext) => {
    const now = audioCtx.currentTime
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(BLIP_FREQ_HZ, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(BLIP_PEAK_GAIN, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + BLIP_DURATION_S)

    osc.connect(gain)
    gain.connect(audioCtx.destination)

    osc.start(now)
    osc.stop(now + BLIP_DURATION_S + 0.01)
  }

  const blip = () => {
    if (muted || disposed) return
    const audioCtx = getContext()
    if (!audioCtx) return
    try {
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume().then(() => {
          if (!muted && !disposed) playBlip(audioCtx)
        }).catch(() => {})
        return
      }
      playBlip(audioCtx)
    } catch {
      // Ignore Web Audio errors when blocked or unsupported
    }
  }

  const setMuted = (nextMuted: boolean) => {
    muted = nextMuted
  }

  const dispose = () => {
    disposed = true
    if (!ctx) return
    const current = ctx
    ctx = null
    try {
      void current.close().catch(() => {})
    } catch {
      // Ignore close errors
    }
  }

  return { unlock, blip, setMuted, dispose }
}
