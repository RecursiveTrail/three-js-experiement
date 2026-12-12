import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createTankBlip } from './audio'
import { FISH_ROSTER } from './constants'
import { initialTankState, reduceTank, type FriendName, type TankState } from './reduce'

const PREVENT_DEFAULT_KEYS = new Set([
  ' ',
  'Spacebar',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Tab',
])

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return target.closest('a, button') !== null
}

export function useFishTank() {
  const [tank, setTank] = useState<TankState>(initialTankState)
  const tankRef = useRef<TankState>(tank)
  tankRef.current = tank

  const [muted, setMuted] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const player = useMemo(() => createTankBlip(), [])

  const toggleMuted = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      player.setMuted(next)
      return next
    })
  }, [player])

  const onAte = useCallback((friend: FriendName) => {
    const prev = tankRef.current
    const next = reduceTank(prev, { type: 'ate', friend }, Math.random, FISH_ROSTER)
    if (next !== prev) {
      tankRef.current = next
      setTank(next)
    }
  }, [])

  const onTick = useCallback((nowMs: number) => {
    const prev = tankRef.current
    const next = reduceTank(prev, { type: 'tick', nowMs }, Math.random, FISH_ROSTER)
    if (next !== prev) {
      tankRef.current = next
      setTank(next)
    }
  }, [])

  useEffect(() => {
    const triggerPress = () => {
      const prev = tankRef.current
      const next = reduceTank(
        prev,
        { type: 'press', nowMs: performance.now(), repeat: false },
        Math.random,
        FISH_ROSTER,
      )
      if (next !== prev) {
        tankRef.current = next
        setTank(next)
        void player.unlock().then(() => player.blip())
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (PREVENT_DEFAULT_KEYS.has(event.key) || event.code === 'Space') {
        event.preventDefault()
      }
      if (isInteractiveTarget(event.target)) return
      triggerPress()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (isInteractiveTarget(event.target)) return
      triggerPress()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [player])

  useEffect(() => {
    return () => {
      player.dispose()
    }
  }, [player])

  return { tank, muted, toggleMuted, onAte, onTick, rootRef }
}
