import { useEffect, useRef, useState, type CSSProperties as _CSS, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { SparklesCore } from "@/components/ui/sparkles";
import { Marquee } from "@/components/ui/marquee";
import { useActiveSection } from "@/lib/use-active-section";

const base = import.meta.env.BASE_URL;
const FRAMES = 82;
const SRC_W = 1600;
const SRC_H = 900;
const frameUrl = (i: number) => `${base}frames/f_${String(i + 1).padStart(3, "0")}.jpg`;

const ticker = ["Self-burrowing pod", "Dual counter-rotating augers", "Regolith as thermal shield", "30 cm target depth", "Solar surface station", "Tethered link", "Conrad Challenge · Innovation Stage"];
const nav: [string, string][] = [["The Challenge", "#challenge"], ["NightRoot", "#nightroot"], ["Engineering", "#engineering"], ["Applications", "#applications"]];

/** Callouts, positioned in source-frame coordinates (0–1) of the fully exploded frame. */
const callouts: { label: string; fx: number; fy: number; side: "l" | "r"; at: number }[] = [
  { label: "Cap & tether port", fx: 0.56, fy: 0.12, side: "r", at: 0.66 },
  { label: "Drive motor", fx: 0.37, fy: 0.43, side: "l", at: 0.71 },
  { label: "Shell panel", fx: 0.67, fy: 0.54, side: "r", at: 0.76 },
  { label: "Inner canister", fx: 0.44, fy: 0.62, side: "l", at: 0.81 },
  { label: "Auger", fx: 0.52, fy: 0.86, side: "r", at: 0.86 },
];

/** How a source frame is placed in a w×h viewport: always keeps the whole product visible (edges are faded by a mask). */
function fit(w: number, h: number) {
  if (w / h >= 1) {
    const s = Math.max((h * 0.88) / SRC_H, (w * 0.8) / SRC_W);
    return { s, ox: (w - SRC_W * s) / 2, oy: h * 0.53 - (SRC_H * s) / 2 };
  }
  const s = Math.max(w / (SRC_W * 0.55), (h * 0.7) / SRC_H);
  return { s, ox: (w - SRC_W * s) / 2, oy: h * 0.42 - (SRC_H * s) / 2 };
}

function useViewport() {
  const [v, setV] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const f = () => setV({ w: window.innerWidth, h: window.innerHeight });
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return v;
}

/** Preloads the frame sequence; reports progress. */
function useFrames() {
  const frames = useRef<HTMLImageElement[]>([]);
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let n = 0;
    frames.current = Array.from({ length: FRAMES }, (_, i) => {
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl(i);
      const done = () => { if (!cancelled) setLoaded(++n); };
      img.onload = done;
      img.onerror = done;
      return img;
    });
    return () => { cancelled = true; };
  }, []);
  return { frames, loaded };
}

function Fade({ p, range, children, className = "" }: { p: MotionValue<number>; range: [number, number, number, number]; children: ReactNode; className?: string }) {
  const opacity = useTransform(p, range, [0, 1, 1, 0]);
  const y = useTransform(p, range, [24, 0, 0, -24]);
  return <motion.div style={{ opacity, y }} className={`pointer-events-none absolute ${className}`}>{children}</motion.div>;
}

export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { w, h } = useViewport();
  const mobile = w < 768;
  const { frames, loaded } = useFrames();
  const activeSection = useActiveSection(["challenge", "nightroot", "engineering", "applications"]);
  const ready = loaded >= FRAMES;
  const lastDrawn = useRef(-1);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.35 });

  /* ---- draw the frame that matches scroll position ---- */
  const draw = (progress: number) => {
    const c = canvas.current;
    if (!c) return;
    const t = Math.min(1, Math.max(0, (progress - 0.14) / 0.76));
    const idx = Math.min(FRAMES - 1, Math.max(0, Math.round(t * (FRAMES - 1))));
    const img = frames.current[idx] ?? frames.current[0];
    if (!img || !img.complete || !img.naturalWidth) return;
    if (idx === lastDrawn.current && c.dataset.sized === `${w}x${h}`) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.dataset.sized !== `${w}x${h}`) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      c.dataset.sized = `${w}x${h}`;
    }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const f = fit(c.width, c.height);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, f.ox, f.oy, SRC_W * f.s, SRC_H * f.s);
    lastDrawn.current = idx;
  };
  useMotionValueEvent(p, "change", draw);
  useEffect(() => { lastDrawn.current = -1; draw(p.get()); }, [ready, w, h]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (loaded >= 1) { lastDrawn.current = -1; draw(p.get()); } }, [loaded >= 1]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- window that expands, then the scene breaks apart ---- */
  const gutter = mobile ? 10 : 20;
  const startW = Math.min(mobile ? 230 : 320, w * 0.62);
  const startH = mobile ? 320 : 420;
  const width = useTransform(p, [0, 0.14], [startW, w - gutter * 2]);
  const height = useTransform(p, [0, 0.14], [startH, h - gutter * 2]);
  const sceneScale = useTransform(p, [0, 0.14], [Math.max(startW / w, startH / h), 1]);
  const leftX = useTransform(p, [0, 0.12], [0, -w * 0.5]);
  const rightX = useTransform(p, [0, 0.12], [0, w * 0.5]);
  const titleOpacity = useTransform(p, [0, 0.09], [1, 0]);
  const hint = useTransform(p, [0, 0.04], [1, 0]);
  const glow = useTransform(p, [0.3, 0.9], [0.15, 1]);
  const barScale = useTransform(p, [0, 1], [0, 1]);
  const counter = useTransform(p, (v) => String(Math.round(Math.min(1, Math.max(0, (v - 0.14) / 0.76)) * (FRAMES - 1)) + 1).padStart(3, "0"));

  const { s: sc, ox, oy } = fit(w, h);
  const fade = "linear-gradient(to right, transparent, black 12%, black 88%, transparent), linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)";
  const edgeMask = { maskImage: fade, WebkitMaskImage: fade, maskComposite: "intersect", WebkitMaskComposite: "source-in" } as _CSS;

  return (
    <section id="home" className="relative bg-navy">
      <div ref={track} className="relative h-[700vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(70vw_60vh_at_75%_30%,rgba(239,122,98,0.30),transparent_70%),radial-gradient(60vw_60vh_at_15%_80%,rgba(86,110,200,0.28),transparent_70%)]" />
          <SparklesCore id="hero-sparkles" background="transparent" minSize={0.4} maxSize={1.2} particleDensity={50} speed={1} particleColor="#f6b39f" className="pointer-events-none absolute inset-0 h-full w-full opacity-60" />

          {/* header */}
          <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 md:px-10">
            <a href="#home" className="font-display flex items-center gap-2 text-lg font-semibold" aria-label="CryoCore Lunar Systems home">
              <span className="text-gold" aria-hidden>✦</span> CryoCore
            </a>
            <nav className="liquid-glass hidden items-center gap-1 rounded-full p-1 text-sm md:flex" aria-label="Main navigation">
              {nav.map(([n, l]) => {
                const on = activeSection === l.slice(1);
                return (
                  <a key={l} href={l} aria-current={on ? "true" : undefined} className={`relative rounded-full px-4 py-1.5 transition-colors duration-300 ${on ? "text-cream" : "text-cream/75 hover:text-cream"}`}>
                    {on && <motion.span layoutId="hero-nav-active" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 rounded-full bg-white/12 ring-1 ring-inset ring-gold/40" />}
                    <span className="relative">{n}</span>
                  </a>
                );
              })}
            </nav>
            <a href="#about" className="glass rounded-full px-4 py-2 text-xs font-semibold text-cream">Our Team ↗</a>
          </header>

          {/* split title */}
          <motion.div style={{ opacity: titleOpacity }} className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center text-center font-display font-bold leading-[0.95] tracking-tight">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.3em] text-gold md:text-xs">Lunar systems · Innovation in progress</p>
            <motion.span style={{ x: leftX }} className="block text-[13vw] md:text-[8vw]">THE NEXT</motion.span>
            <span className="block" style={{ height: startH - 40 }} />
            <motion.span style={{ x: rightX }} className="block bg-gradient-to-r from-gold-light to-gold bg-clip-text text-[13vw] text-transparent md:text-[8vw]">GOES BENEATH.</motion.span>
          </motion.div>

          {/* expanding window holding the scrubbed canvas */}
          <div className="absolute inset-0 z-20 grid place-items-center">
            <motion.div style={{ width, height }} className="relative grid place-items-center overflow-hidden rounded-[28px] border border-white/20 bg-[#0d1530] shadow-[0_30px_120px_rgba(8,12,30,0.6)] md:rounded-[32px]">
              <motion.div style={{ scale: sceneScale, width: w, height: h }} className="absolute left-1/2 top-1/2 -ml-[50vw] -mt-[50vh] origin-center" >
                <canvas ref={canvas} style={edgeMask} className="h-full w-full" aria-label="Scroll-driven animation of the NightRoot pod breaking apart into its components" role="img" />
              </motion.div>
              {/* colour wash + fluted glass edges */}
              <motion.div style={{ opacity: glow }} className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_80%_35%,rgba(239,122,98,0.40),transparent_70%),radial-gradient(50%_60%_at_10%_90%,rgba(86,110,200,0.30),transparent_70%)] mix-blend-screen" />
                <div className="fluted absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,transparent_38%,black_95%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,transparent_38%,black_95%)]" />
              </motion.div>
            </motion.div>
          </div>

          {/* scrim so captions stay legible over the product */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-[42%] bg-gradient-to-t from-navy/90 via-navy/40 to-transparent" />

          {/* chapter captions */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[60%]">
            <Fade p={p} range={[0.13, 0.19, 0.3, 0.36]} className="bottom-10 left-6 max-w-xl md:bottom-16 md:left-14">
              <p className="font-display mb-3 text-[11px] uppercase tracking-[0.3em] text-gold">01 / Assembled</p>
              <h1 className="font-display text-[8.5vw] font-medium leading-[0.98] tracking-tight text-cream md:text-6xl">One compact pod.</h1>
              <p className="mt-4 max-w-md text-sm text-cream/85 md:text-base">NightRoot (NRT-01) — a proposed self-burrowing lunar pod designed to explore how the Moon's own soil could help protect critical technology.</p>
            </Fade>
            <Fade p={p} range={[0.37, 0.43, 0.56, 0.62]} className="bottom-10 left-6 max-w-xl md:bottom-16 md:left-14">
              <p className="font-display mb-3 text-[11px] uppercase tracking-[0.3em] text-gold">02 / Coming apart</p>
              <h2 className="font-display text-[8.5vw] font-medium leading-[0.98] tracking-tight text-cream md:text-6xl">A few essential parts.</h2>
              <p className="mt-4 max-w-md text-sm text-cream/85 md:text-base">Keep scrolling — the shell opens up and every component separates.</p>
            </Fade>
            <Fade p={p} range={[0.64, 0.7, 0.88, 0.93]} className="bottom-10 left-6 max-w-xl md:bottom-16 md:left-14">
              <p className="font-display mb-3 text-[11px] uppercase tracking-[0.3em] text-gold">03 / Laid bare</p>
              <h2 className="font-display text-[8.5vw] font-medium leading-[0.98] tracking-tight text-cream md:text-6xl">Every component, in view.</h2>
            </Fade>
            <Fade p={p} range={[0.92, 0.96, 1.2, 1.3]} className="bottom-10 left-6 md:bottom-16 md:left-14">
              <h2 className="font-display text-[8vw] font-medium leading-[1] tracking-tight text-cream md:text-5xl">Now see how it works.</h2>
              <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-5">
                <a href="#nightroot" className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-navy transition hover:bg-gold-light">Discover NightRoot ↗</a>
                <a href="#engineering" className="text-sm text-cream/90 hover:text-white">Explore the engineering ↗</a>
              </div>
            </Fade>
          </div>

          {/* part callouts, mapped to the exploded frame */}
          {!mobile && callouts.map((c) => (
            <Callout key={c.label} p={p} c={c} x={ox + c.fx * SRC_W * sc} y={oy + c.fy * SRC_H * sc} />
          ))}

          {/* spec card + progress rail */}
          <Fade p={p} range={[0.9, 0.95, 1.2, 1.3]} className="z-30 right-6 top-24 hidden w-72 md:right-14 md:block">
            <div className="[text-shadow:0_2px_16px_rgba(20,27,52,0.9)]">
              <p className="font-display border-b border-white/25 pb-2 text-[10px] uppercase tracking-[0.25em] text-cream/80">NRT—01 · concept envelope</p>
              {[["Pod length", "280 mm"], ["Pod diameter", "80 mm"], ["Target depth", "300 mm"]].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between border-b border-white/15 py-2.5 text-sm">
                  <span className="text-cream/70">{k}</span><span className="font-display font-semibold text-cream">{v}</span>
                </div>
              ))}
              <p className="font-display mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-gold"><span className="h-1.5 w-1.5 rounded-full bg-gold" />Preliminary · not verified</p>
            </div>
          </Fade>

          <motion.p style={{ opacity: hint }} className="font-display absolute inset-x-0 bottom-8 z-30 text-center text-[11px] uppercase tracking-[0.3em] text-cream/70">
            Scroll to expand ↓
          </motion.p>
          <div className="pointer-events-none absolute bottom-5 right-6 z-30 hidden items-center gap-3 md:flex">
            <span className="font-display text-[10px] tracking-[0.25em] text-cream/60">NRT—01 / FRAME <motion.span>{counter}</motion.span> / {FRAMES}</span>
            <div className="h-px w-28 bg-white/15"><motion.div style={{ scaleX: barScale }} className="h-px origin-left bg-gold" /></div>
          </div>

          {!ready && (
            <div className="absolute inset-x-0 bottom-3 z-50 text-center font-display text-[10px] tracking-[0.3em] text-cream/50">
              LOADING SEQUENCE {Math.round((loaded / FRAMES) * 100)}%
            </div>
          )}
        </div>
      </div>

      <div className="relative border-y border-white/10 bg-navy-2/60 py-3">
        <Marquee pauseOnHover className="[--duration:40s]">
          {ticker.map((t) => (
            <span key={t} className="font-display flex items-center gap-4 px-4 text-xs uppercase tracking-[0.25em] text-muted">
              <span className="text-gold">✦</span> {t}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

function Callout({ p, c, x, y }: { p: MotionValue<number>; c: (typeof callouts)[number]; x: number; y: number }) {
  const opacity = useTransform(p, [c.at, c.at + 0.04], [0, 1]);
  const grow = useTransform(p, [c.at, c.at + 0.05], [0, 1]);
  const len = 70;
  const left = c.side === "l";
  return (
    <motion.div style={{ opacity, left: left ? x - len - 150 : x, top: y }} className="pointer-events-none absolute z-30 flex w-[calc(150px+70px)] -translate-y-1/2 items-center" aria-hidden>
      {left ? (
        <>
          <span className="font-display w-[150px] text-right text-xs tracking-wide text-cream">{c.label}</span>
          <motion.span style={{ scaleX: grow }} className="h-px w-[70px] origin-left bg-gold" />
          <span className="-ml-[3px] h-1.5 w-1.5 rounded-full bg-gold" />
        </>
      ) : (
        <>
          <span className="-mr-[3px] h-1.5 w-1.5 rounded-full bg-gold" />
          <motion.span style={{ scaleX: grow }} className="h-px w-[70px] origin-left bg-gold" />
          <span className="font-display pl-2 text-xs tracking-wide text-cream">{c.label}</span>
        </>
      )}
    </motion.div>
  );
}
