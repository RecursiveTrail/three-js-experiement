import { FishTank } from './FishTank'
import { FishTankBoundary } from './FishTankBoundary'
import { Overlays } from './Overlays'
import { useFishTank } from './useFishTank'

export function FishTankPage() {
  const { tank, muted, toggleMuted, onAte, onTick, rootRef } = useFishTank()
  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      style={{
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        position: 'relative',
        outline: 'none',
        background: '#b7e4ff',
      }}
    >
      <FishTankBoundary
        fallback={
          <div style={{ padding: 24, color: '#0f2d4a' }}>
            The aquarium could not load. Try refresh.
          </div>
        }
      >
        <FishTank tank={tank} onAte={onAte} onTick={onTick} />
      </FishTankBoundary>
      <Overlays tank={tank} muted={muted} onToggleMute={toggleMuted} />
    </div>
  )
}
