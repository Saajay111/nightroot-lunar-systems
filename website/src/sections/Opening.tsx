import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";

const logo = `${import.meta.env.BASE_URL}logos/mark.png`; // swap this file to change the logo
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Full-screen opening: the mark lands as a liquid-glass droplet, the glass lets go, then the screen lifts to reveal the site.
 * The hero is already mounted underneath, so its frame sequence loads while this plays.
 */
export function Opening() {
  const [open, setOpen] = useState(() => !window.location.hash); // deep links go straight to their section

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    window.scrollTo(0, 0);
    root.style.overflow = "hidden";
    const timer = window.setTimeout(close, reducedMotion() ? 1500 : 4600);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", key);
    return () => { root.style.overflow = ""; window.clearTimeout(timer); window.removeEventListener("keydown", key); };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="opening" exit={reducedMotion() ? { opacity: 0 } : { y: "-100%" }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9000] bg-[#f4f6fa]">
          <GlassIconReveal logo={logo} label="CryoCore Lunar Systems logo" look="light" originalColors loop={false}
            background="#f4f6fa" tileSize={340} logoScale={0.58} finalScale={0.9} tuning={{ startZoom: 1.2, shadow: 1.6 }} className="absolute inset-0" />
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion() ? 0 : 2.3, duration: 0.8 }}
            className="font-display pointer-events-none absolute inset-x-0 bottom-[11%] text-center text-lg font-semibold tracking-[0.35em] text-navy md:text-2xl">
            CRYOCORE <span className="block pt-2 text-[10px] font-medium text-[#2470c4] md:text-xs">LUNAR SYSTEMS</span>
          </motion.p>
          <button type="button" onClick={close} className="font-display absolute bottom-6 right-6 rounded-full border border-navy/25 px-5 py-2 text-[11px] uppercase tracking-[0.25em] text-navy/80 transition hover:border-navy hover:bg-navy hover:text-white">
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
