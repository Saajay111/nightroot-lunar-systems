"use client"

import { useEffect, useRef } from "react"
import type { MotionValue } from "motion/react"
import { cn } from "@/lib/utils"

/**
 * Large, always-animating vortex (mesh funnel in the regolith) with the pod + auger
 * descending along its axis. Depth is driven by `progress` (0–1, e.g. scroll progress):
 *   0–0.1 on the surface · 0.1–0.72 burrowing down · ≥0.72 at the ~30 cm target · ≥0.78 "protect" rings
 * Inspired by 21st.dev "prismatic-display" (Vortex topology) by daiwiikharihar.
 * Schematic illustration only — not a simulation or test result.
 */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const depthAt = (p: number) => easeInOut(clamp((p - 0.1) / 0.62))

export function VortexDrill({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, H = 0, raf = 0, last = 0, visible = true
    let podY = -1, spin = 0, label = 0, rings = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      W = r.width; H = r.height
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const N = 30, M = 64
    const CORAL = [239, 122, 98], BLUE = [112, 142, 235]
    const mix = (t: number) => CORAL.map((c, i) => Math.round(c + (BLUE[i] - c) * t))

    const draw = (time: number, dt: number) => {
      const p = progress.get()
      const d = depthAt(p)
      const surfaceY = H * 0.27, axisX = W / 2
      const pw = clamp(H * 0.055, 24, 58), ph = pw * 1.8, augerL = pw
      const restY = surfaceY - ph - augerL + 4
      const deepY = surfaceY + H * 0.34
      const target = restY + (deepY - restY) * d
      if (podY < 0) podY = restY
      podY += (target - podY) * Math.min(1, dt * 7)
      const moving = Math.abs(target - podY) > 0.8
      spin += dt * (moving ? 16 : 2.4)
      label += ((d > 0.97 ? 1 : 0) - label) * Math.min(1, dt * 4)
      rings += ((p > 0.78 ? 1 : 0) - rings) * Math.min(1, dt * 3)

      ctx.clearRect(0, 0, W, H)
      const scale = clamp(H / 520, 0.9, 2)

      // regolith ground + surface line
      const g = ctx.createLinearGradient(0, surfaceY, 0, H)
      g.addColorStop(0, "rgba(120,140,220,0.10)"); g.addColorStop(1, "rgba(20,27,52,0)")
      ctx.fillStyle = g; ctx.fillRect(0, surfaceY, W, H - surfaceY)
      const sl = ctx.createLinearGradient(0, 0, W, 0)
      sl.addColorStop(0, "rgba(239,122,98,0)"); sl.addColorStop(0.5, "rgba(239,122,98,0.7)"); sl.addColorStop(1, "rgba(239,122,98,0)")
      ctx.strokeStyle = sl; ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.moveTo(0, surfaceY); ctx.lineTo(W, surfaceY); ctx.stroke()

      // vortex geometry
      const Rmax = Math.min(W * (W < 700 ? 0.42 : 0.3), H * 0.5), depth = H * 0.64, squash = 0.2
      type P = { x: number; y: number; front: boolean; t: number }
      const grid: P[][] = []
      for (let k = 0; k < N; k++) {
        const t = k / (N - 1)
        const r = Rmax * Math.pow(1 - t, 1.15) + 4
        const cy = surfaceY + t * depth
        const phase = time * (0.35 + 1.1 * t) + t * 3.2
        const row: P[] = []
        for (let j = 0; j < M; j++) {
          const th = (j / M) * Math.PI * 2 + phase
          row.push({ x: axisX + r * Math.cos(th), y: cy + r * squash * Math.sin(th), front: Math.sin(th) > 0, t })
        }
        grid.push(row)
      }

      const pass = (front: boolean) => {
        ctx.globalCompositeOperation = "lighter"
        for (let k = 0; k < N; k++) {
          for (let j = 0; j < M; j++) {
            const q0 = grid[k][j]
            if (q0.front !== front) continue
            const [r, gC, b] = mix(q0.t)
            if (k < N - 1 && j % 2 === 0) {
              const q = grid[k + 1][(j + 1) % M]
              ctx.strokeStyle = `rgba(${r},${gC},${b},${front ? 0.17 : 0.07})`
              ctx.lineWidth = 0.8
              ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q.x, q.y); ctx.stroke()
            }
            ctx.fillStyle = `rgba(${r},${gC},${b},${front ? 0.9 : 0.38})`
            const sz = (front ? 1.9 : 1.2) * scale
            ctx.fillRect(q0.x - sz / 2, q0.y - sz / 2, sz, sz)
          }
        }
        ctx.globalCompositeOperation = "source-over"
      }

      // glow at the funnel mouth
      const mouth = ctx.createRadialGradient(axisX, surfaceY, 4, axisX, surfaceY, Rmax)
      mouth.addColorStop(0, "rgba(239,122,98,0.30)"); mouth.addColorStop(1, "rgba(239,122,98,0)")
      ctx.save(); ctx.translate(0, surfaceY); ctx.scale(1, squash * 1.6); ctx.translate(0, -surfaceY)
      ctx.fillStyle = mouth; ctx.beginPath(); ctx.arc(axisX, surfaceY, Rmax, 0, Math.PI * 2); ctx.fill(); ctx.restore()

      pass(false) // back half of the vortex

      // surface station + tether
      const sx = Math.min(axisX + Rmax * 1.12, W - 48 * scale), u = scale
      ctx.fillStyle = "#232f55"; ctx.strokeStyle = "rgba(239,122,98,0.65)"; ctx.lineWidth = 1
      ctx.fillRect(sx - 12 * u, surfaceY - 19 * u, 24 * u, 19 * u); ctx.strokeRect(sx - 12 * u, surfaceY - 19 * u, 24 * u, 19 * u)
      ctx.fillStyle = "rgba(239,122,98,0.8)"
      ctx.beginPath(); ctx.moveTo(sx + 14 * u, surfaceY - 17 * u); ctx.lineTo(sx + 38 * u, surfaceY - 17 * u); ctx.lineTo(sx + 31 * u, surfaceY - 7 * u); ctx.lineTo(sx + 10 * u, surfaceY - 7 * u); ctx.fill()
      ctx.strokeStyle = "rgba(246,179,159,0.6)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.moveTo(sx, surfaceY); ctx.quadraticCurveTo(sx - Rmax * 0.3, surfaceY + 50 * u + (podY - surfaceY) * 0.35, axisX + pw * 0.3, podY + 4); ctx.stroke()
      ctx.setLineDash([])

      // "protect" rings around the pod
      if (rings > 0.02) {
        for (let i = 0; i < 3; i++) {
          const f = (time * 0.6 + i / 3) % 1
          ctx.strokeStyle = `rgba(239,122,98,${(rings * (1 - f) * 0.75).toFixed(3)})`
          ctx.lineWidth = 1.4
          ctx.beginPath(); ctx.ellipse(axisX, podY + ph * 0.8, pw * (1.3 + f * 3), ph * (0.8 + f * 1.1), 0, 0, Math.PI * 2); ctx.stroke()
        }
      }

      // ~30 cm depth marker beside the pod
      if (label > 0.02) {
        const lx = axisX + pw * 2
        ctx.globalAlpha = label
        ctx.strokeStyle = "rgba(246,179,159,0.8)"; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.moveTo(lx, surfaceY); ctx.lineTo(lx, podY + ph + augerL); ctx.stroke(); ctx.setLineDash([])
        ctx.fillStyle = "#f6b39f"; ctx.font = `600 ${Math.round(11 * Math.min(scale, 1.3))}px 'Space Grotesk', sans-serif`; ctx.textAlign = "left"
        ctx.fillText("~30 cm target", lx + 8, (surfaceY + podY + ph + augerL) / 2)
        ctx.globalAlpha = 1
      }

      // pod body
      const px = axisX - pw / 2
      const body = ctx.createLinearGradient(px, 0, px + pw, 0)
      body.addColorStop(0, "#cfc8b4"); body.addColorStop(0.45, "#f3ece4"); body.addColorStop(1, "#bdb6a2")
      ctx.fillStyle = body
      ctx.beginPath(); ctx.roundRect(px, podY, pw, ph, pw * 0.2); ctx.fill()
      ctx.fillStyle = "rgba(20,27,52,0.55)"; ctx.beginPath(); ctx.roundRect(px + pw * 0.22, podY + ph * 0.14, pw * 0.56, ph * 0.1, 3); ctx.fill()
      ctx.fillStyle = "rgba(20,27,52,0.25)"; ctx.fillRect(px, podY + ph * 0.86, pw, ph * 0.05)

      // auger (spinning helix)
      const ay = podY + ph
      ctx.fillStyle = "#c79a55"
      ctx.beginPath(); ctx.moveTo(axisX - pw * 0.34, ay); ctx.lineTo(axisX + pw * 0.34, ay); ctx.lineTo(axisX, ay + augerL); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = "#5b3f16"; ctx.lineWidth = 1.5
      for (let i = 0; i < 5; i++) {
        const f = (i / 5 + (spin % (Math.PI * 2)) / (Math.PI * 2)) % 1
        const yy = ay + f * augerL, half = pw * 0.34 * (1 - f)
        ctx.beginPath(); ctx.moveTo(axisX - half, yy); ctx.lineTo(axisX + half, yy + 3 * (1 - f)); ctx.stroke()
      }

      pass(true) // front half of the vortex passes over the pod
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) { last = time; return }
      const dt = Math.min(0.05, (time - (last || time)) / 1000)
      last = time
      draw(time / 1000, dt)
    }

    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(1, 10) })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    let unsub = () => {}
    if (reduce) { unsub = progress.on("change", () => draw(1, 10)); draw(1, 10) } else raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); unsub() }
  }, [progress])

  return <canvas ref={ref} role="img" aria-label="Animated schematic of the pod burrowing down through a vortex of regolith" className={cn("h-full w-full", className)} />
}

export default VortexDrill
