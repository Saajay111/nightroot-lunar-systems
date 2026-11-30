"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Full-bleed background of true concentric circles of readable, rotating text, evenly spaced,
 * leaving a clear circular hole in the middle for the content. Neighbouring rings counter-rotate.
 * Stand-in for 21st.dev "hero-text-ring-funnel" by nikolas-sapa (install blocked by the free
 * daily limit); same file path so it can be swapped for the original later.
 */
export function HeroTextRingFunnel({
  className,
  phrase = "EARTH DAYS OF NIGHT  ·  A LONG PERIOD IN DARKNESS  ·  NIGHTROOT  ·  ",
  gap = 46,
  fontSize = 12,
  speed = 0.05,
  /** Radius of the empty centre, as a fraction of min(width, height) / 2 … */
  hole = 0.78,
}: {
  className?: string
  phrase?: string
  gap?: number
  fontSize?: number
  speed?: number
  hole?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, H = 0, raf = 0, last = 0, visible = true, t = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      W = r.width; H = r.height
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2, cy = H / 2
      const rIn = Math.min(W, H) * 0.5 * hole            // clear circle for the content
      const rOut = Math.hypot(W, H) / 2 + gap            // reach the corners
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textAlign = "center"; ctx.textBaseline = "middle"
      const adv = fontSize * 0.62
      let ring = 0
      for (let r = rIn; r < rOut; r += gap, ring++) {
        const n = Math.floor((2 * Math.PI * r) / adv)
        const text = phrase.repeat(Math.ceil(n / phrase.length) + 1).slice(0, n)
        const dir = ring % 2 === 0 ? 1 : -1
        const spin = t * dir * (0.55 + (ring % 3) * 0.18)
        const edge = Math.min(1, (rOut - r) / (gap * 5))   // fade towards the rim
        const near = Math.min(1, (r - rIn) / (gap * 0.9) + 0.35) // soften next to the content
        const a = 0.34 * edge * near
        ctx.fillStyle = ring % 4 === 0 ? `rgba(214,104,82,${(a * 1.05).toFixed(3)})` : `rgba(112,122,160,${a.toFixed(3)})`
        for (let c = 0; c < n; c++) {
          const ang = (c / n) * Math.PI * 2 + spin
          ctx.save()
          ctx.translate(cx + r * Math.cos(ang), cy + r * Math.sin(ang))
          ctx.rotate(ang + Math.PI / 2)
          ctx.fillText(text[c], 0, 0)
          ctx.restore()
        }
      }
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || time - last < 33) return
      const dt = last ? (time - last) / 1000 : 0
      last = time
      t += dt * speed * Math.PI * 2
      draw()
    }

    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw() })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    if (reduce) draw(); else raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [phrase, gap, fontSize, speed, hole])

  return <canvas ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />
}

export default HeroTextRingFunnel
