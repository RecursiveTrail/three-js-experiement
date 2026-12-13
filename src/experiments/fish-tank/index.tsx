import { useState } from 'react'
import { FishTank } from './FishTank'
import { FishTankBoundary } from './FishTankBoundary'
import { Overlays } from './Overlays'
import { useFishTank } from './useFishTank'
import { useFishTankShell } from './viewport'

export function FishTankPage() {
  const { tank, muted, toggleMuted, onAte, onTick, rootRef } = useFishTank()
  const shell = useFishTankShell()
  const [lookSeq, setLookSeq] = useState(0)
  return (
    <div
      ref={rootRef}
      className="fish-tank-shell"
      tabIndex={-1}
      style={{
        position: 'fixed',
        top: shell.top,
        left: shell.left,
        width: shell.width,
        height: shell.height,
        overflow: 'hidden',
        outline: 'none',
        background: '#07365c',
      }}
    >
      <div style={{ position: 'absolute', inset: 0 }}>
        <FishTankBoundary
          fallback={
            <div style={{ padding: 24, color: '#e7f6ff' }}>
              The aquarium could not load. Try refresh.
            </div>
          }
        >
          <FishTank tank={tank} lookSeq={lookSeq} onAte={onAte} onTick={onTick} />
        </FishTankBoundary>
      </div>
      <Overlays
        tank={tank}
        muted={muted}
        onToggleMute={toggleMuted}
        onLook={() => setLookSeq((seq) => seq + 1)}
      />
    </div>
  )
}
