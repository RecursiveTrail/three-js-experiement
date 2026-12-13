import { useEffect, useState } from 'react'

export type ViewportBox = {
  top: number
  left: number
  width: number
  height: number
}

/**
 * The shell uses the visual viewport, which is the part of the screen not
 * covered by the mobile browser bar. In landscape that bar shortens the
 * height. `100vw` is wider than that visible area and scrolls the tank sideways.
 */
export function shellFromViewport(
  visual: { width: number; height: number; offsetLeft: number; offsetTop: number } | null,
  layout: { width: number; height: number },
): ViewportBox {
  if (visual && visual.width > 0 && visual.height > 0) {
    return {
      top: visual.offsetTop,
      left: visual.offsetLeft,
      width: visual.width,
      height: visual.height,
    }
  }
  return { top: 0, left: 0, width: layout.width, height: layout.height }
}

function readShell(): ViewportBox {
  const visual = window.visualViewport
  return shellFromViewport(
    visual
      ? {
          width: visual.width,
          height: visual.height,
          offsetLeft: visual.offsetLeft,
          offsetTop: visual.offsetTop,
        }
      : null,
    { width: window.innerWidth, height: window.innerHeight },
  )
}

export function useFishTankShell(): ViewportBox {
  const [box, setBox] = useState<ViewportBox>(readShell)

  useEffect(() => {
    const update = () => setBox(readShell())
    update()
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    const visual = window.visualViewport
    visual?.addEventListener('resize', update)
    visual?.addEventListener('scroll', update)

    const html = document.documentElement
    const body = document.body
    const prevHtml = html.style.overflow
    const prevBody = body.style.overflow
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'

    const stopScroll = (event: TouchEvent) => {
      event.preventDefault()
    }
    document.addEventListener('touchmove', stopScroll, { passive: false })

    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
      visual?.removeEventListener('resize', update)
      visual?.removeEventListener('scroll', update)
      html.style.overflow = prevHtml
      body.style.overflow = prevBody
      document.removeEventListener('touchmove', stopScroll)
    }
  }, [])

  return box
}
