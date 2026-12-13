/** Vertical ripple in metres. Local plane X/Y are the tank's X/Z before the surface is laid flat. */
export function waterSurfaceOffset(x: number, y: number, timeSec: number): number {
  return (
    Math.sin(x * 3.1 + timeSec * 1.4) * 0.012 +
    Math.sin(y * 4.2 + timeSec * 1.1) * 0.008 +
    Math.sin((x + y) * 2.2 + timeSec * 0.8) * 0.006
  )
}
