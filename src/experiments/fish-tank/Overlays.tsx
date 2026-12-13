import { Link } from 'react-router-dom'
import { FISH_ROSTER } from './constants'
import { FRIENDS, type FriendName, type TankState } from './reduce'

const FRIEND_COLOR_BY_NAME: Record<FriendName, string> = {
  Bub: FISH_ROSTER.find((f) => f.friend === 'Bub')?.color ?? '#3ec6ff',
  Gold: FISH_ROSTER.find((f) => f.friend === 'Gold')?.color ?? '#ffc233',
  Dot: FISH_ROSTER.find((f) => f.friend === 'Dot')?.color ?? '#ff5ea8',
  Zip: FISH_ROSTER.find((f) => f.friend === 'Zip')?.color ?? '#7dff4a',
  Pip: FISH_ROSTER.find((f) => f.friend === 'Pip')?.color ?? '#c084fc',
}

const pillButton = {
  pointerEvents: 'auto' as const,
  cursor: 'pointer',
  border: 'none',
  borderRadius: 999,
  padding: '6px 14px',
  fontWeight: 600,
  color: '#0f2d4a',
  background: 'rgba(255, 255, 255, 0.72)',
}

export function Overlays({
  tank,
  muted,
  onToggleMute,
  onLook,
}: {
  tank: TankState
  muted: boolean
  onToggleMute: () => void
  onLook: () => void
}) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: 'system-ui, sans-serif',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 'max(12px, env(safe-area-inset-top))',
          paddingRight: 'max(12px, env(safe-area-inset-right))',
          paddingLeft: 'max(12px, env(safe-area-inset-left))',
        }}
      >
        <div style={{ pointerEvents: 'auto' }}>
          <Link
            to="/"
            style={{
              color: '#0f2d4a',
              fontWeight: 600,
              textDecoration: 'none',
              background: 'rgba(255, 255, 255, 0.72)',
              padding: '6px 12px',
              borderRadius: 999,
            }}
          >
            Home
          </Link>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(event) => {
              event.stopPropagation()
              event.preventDefault()
              onLook()
            }}
            onKeyDown={(event) => {
              event.preventDefault()
              event.stopPropagation()
            }}
            style={pillButton}
          >
            Look
          </button>
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(event) => {
              event.stopPropagation()
              event.preventDefault()
              onToggleMute()
            }}
            onKeyDown={(event) => {
              event.preventDefault()
              event.stopPropagation()
            }}
            style={pillButton}
          >
            {muted ? 'Unmute' : 'Mute'}
          </button>
        </div>
      </div>

      {tank.visitorName ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16vw',
            fontWeight: 800,
            lineHeight: 1,
            color: '#ffffff',
            textShadow: '0 6px 28px rgba(10, 42, 74, 0.45)',
          }}
        >
          {tank.visitorName}
        </div>
      ) : null}

      <div
        style={{
          position: 'absolute',
          left: 'max(16px, env(safe-area-inset-left))',
          bottom: 'max(16px, env(safe-area-inset-bottom))',
          display: 'flex',
          gap: 12,
          alignItems: 'center',
        }}
      >
        {FRIENDS.map((friend) => {
          const count = tank.stars[friend]
          if (count <= 0) return null
          return (
            <div
              key={friend}
              aria-label={friend}
              style={{
                display: 'flex',
                gap: 2,
                fontSize: 24,
                lineHeight: 1,
                color: FRIEND_COLOR_BY_NAME[friend],
                textShadow: '0 2px 6px rgba(10, 42, 74, 0.45)',
              }}
            >
              {Array.from({ length: count }, (_, idx) => (
                <span key={`${friend}-${idx}`}>★</span>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
