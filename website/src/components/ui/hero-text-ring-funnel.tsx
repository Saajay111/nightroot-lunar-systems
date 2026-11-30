"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * A few large concentric rings of bold, readable text, spinning continuously. The outermost ring
 * is the biggest and brightest; each ring inside it is smaller and fainter, so the stack reads as
 * a funnel looking down into the middle, where the content sits. Radii are fixed (nothing drifts
 * inward); the rings only rotate, alternating direction.
 * Stand-in for 21st.dev "hero-text-ring-funnel" by nikolas-sapa (install blocked by the free
 * daily limit); same file path so it can be swapped for the original later.
 */
export function HeroTextRingFunnel({
  className,
  phrase = "EARTH DAYS OF NIGHT  |  A LONG PERIOD IN DARKNESS  |  NIGHTROOT  |  ",
  rings = 4,
  taper = 0.8,
  letterScale = 0.14,
  speed = 0.1,
  baseColor = "198,206,232",
  accentColor = "239,122,98",
  intensity = 0.5,
}: {
  className?: string
  phrase?: string
  rings?: number
  /** radius ratio between neighbouring rings (smaller = steeper funnel) */
  taper?: number
  /** target letter height as a fraction of the ring radius */
  letterScale?: number
  /** rotation speed in radians/second for the innermost ring */
  speed?: number
  baseColor?: string
  accentColor?: string
  /** peak opacity of the outermost ring */
  intensity?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, H = 0, raf = 0, last = 0, visible = true, t = 0
    const FONT = "700 {s}px 'Space Grotesk', ui-sans-serif, system-ui, sans-serif"
    const chars = Array.from(phrase)
    // glyph widths at 1px, measured once
    let unit: number[] = []
    let unitTotal = 1
    const measure = () => {
      ctx.font = FONT.replace("{s}", "100")
      unit = chars.map((c) => ctx.measureText(c).width / 100)
      unitTotal = unit.reduce((a, b) => a + b, 0)
    }
    // sparse dust drifting around the funnel
    const dust = Array.from({ length: 46 }, () => ({ a: Math.random() * Math.PI * 2, r: 0.35 + Math.random() * 1.1, v: (Math.random() - 0.5) * 0.12, s: 0.6 + Math.random() * 1.4 }))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      W = r.width; H = r.height
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      measure()
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2, cy = H / 2
      // innermost ring just clears the content block in the middle
      const rInner = Math.max(190, Math.min(400, Math.hypot(Math.min(W * 0.4, 280), H * 0.36)))
      ctx.textAlign = "center"; ctx.textBaseline = "middle"

      // dust
      for (const d of dust) {
        const ang = d.a + t * d.v
        ctx.fillStyle = `rgba(${baseColor},0.22)`
        ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * d.r * rInner * 1.6, cy + Math.sin(ang) * d.r * rInner * 1.6, d.s, 0, Math.PI * 2); ctx.fill()
      }

      for (let k = 0; k < rings; k++) {            // k = 0 is the innermost / farthest ring
        const r = rInner * Math.pow(1 / taper, k)
        const circ = 2 * Math.PI * r
        const targetFs = r * letterScale
        const reps = Math.max(1, Math.round(circ / (unitTotal * targetFs)))
        const fs = circ / (reps * unitTotal)       // whole number of phrases fits the circle exactly
        const depth = rings > 1 ? k / (rings - 1) : 1
        const a = intensity * (0.3 + 0.7 * depth)  // nearer (bigger) rings are brighter
        const dir = k % 2 === 0 ? 1 : -1
        const spin = t * dir * (0.55 + 0.45 * (1 - depth)) * speed * 2
        ctx.font = FONT.replace("{s}", fs.toFixed(2))
        ctx.fillStyle = k === rings - 2 ? `rgba(${accentColor},${(a * 1.1).toFixed(3)})` : `rgba(${baseColor},${a.toFixed(3)})`
        let s = 0
        for (let rep = 0; rep < reps; rep++) {
          for (let i = 0; i < chars.length; i++) {
            const w = unit[i] * fs
            const ang = ((s + w / 2) / circ) * Math.PI * 2 + spin
            s += w
            if (chars[i] === " ") continue
            ctx.save()
            ctx.translate(cx + r * Math.cos(ang), cy + r * Math.sin(ang))
            ctx.rotate(ang + Math.PI / 2)
            ctx.fillText(chars[i], 0, 0)
            ctx.restore()
          }
        }
      }
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) { last = time; return }
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0
      last = time
      t += dt
      draw()
    }

    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw() })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    document.fonts?.ready.then(() => { measure(); if (reduce) draw() })
    if (reduce) draw(); else raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [phrase, rings, taper, letterScale, speed, baseColor, accentColor, intensity])

  return <canvas ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />
}

export default HeroTextRingFunnel
