import { motion } from "motion/react";
import { StickyScroll } from "@/components/ui/sticky-scroll-reveal";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";
import { Section, SectionHeading } from "./shared";

/** Schematic cross-section for each deployment step. Pod y-position per step. */
function StepVisual({ step }: { step: 0 | 1 | 2 | 3 }) {
  const y = [52, 96, 150, 150][step];
  return (
    <svg viewBox="0 0 384 288" className="h-full w-full" role="img" aria-label={`Schematic of deployment step ${step + 1}`}>
      <rect width="384" height="288" fill="#141b34" />
      <rect y="84" width="384" height="204" fill="#1f2a4d" />
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={(i * 97) % 384} cy={96 + ((i * 53) % 190)} r={1 + (i % 3)} fill="#3a4875" />
      ))}
      <line x1="0" y1="84" x2="384" y2="84" stroke="#ef7a62" strokeOpacity="0.6" />
      {/* surface station */}
      <rect x="250" y="62" width="26" height="22" rx="2" fill="#232f55" stroke="#ef7a62" strokeOpacity="0.5" />
      <rect x="282" y="66" width="34" height="8" fill="#ef7a62" opacity="0.7" transform="skewX(-20)" />
      {/* tether */}
      <motion.line x1="263" x2="192" y1="84" initial={false} animate={{ y2: y }} stroke="#ef7a62" strokeOpacity="0.5" strokeDasharray="3 3" />
      {step === 3 && [0, 1, 2].map((i) => (
        <motion.circle key={i} cx="192" cy={y + 28} r="30" fill="none" stroke="#ef7a62"
          initial={{ opacity: 0.6, scale: 0.6 }} animate={{ opacity: 0, scale: 2.2 }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8 }} style={{ transformOrigin: `192px ${y + 28}px` }} />
      ))}
      {/* pod */}
      <motion.g initial={false} animate={{ y }} transition={{ type: "spring", stiffness: 60, damping: 14 }}>
        <rect x="172" y="0" width="40" height="56" rx="8" fill="#efe9d8" />
        <rect x="180" y="12" width="24" height="8" rx="3" fill="#141b34" opacity="0.6" />
        <motion.g animate={step === 1 ? { rotate: [0, 6, -6, 0] } : {}} transition={{ repeat: Infinity, duration: 0.5 }} style={{ transformOrigin: "192px 56px" }}>
          <path d="M184 56 l8 20 l8 -20 z" fill="#ef7a62" />
        </motion.g>
      </motion.g>
      {step === 2 && (
        <g fontFamily="Space Grotesk" fontSize="10" fill="#f6b39f">
          <line x1="130" y1="84" x2="130" y2="178" stroke="#f6b39f" strokeOpacity="0.6" />
          <text x="40" y="136">~30 cm target</text>
        </g>
      )}
    </svg>
  );
}

const steps = [
  { title: "01 — Deploy", description: "The system is placed on the lunar surface.", content: <StepVisual step={0} /> },
  { title: "02 — Burrow", description: "The proposed dual counter-rotating auger assembly is intended to move the pod into the regolith.", content: <StepVisual step={1} /> },
  { title: "03 — Position", description: "The current concept targets a subsurface depth of approximately 30 cm.", content: <StepVisual step={2} /> },
  { title: "04 — Protect", description: "Surrounding regolith may provide passive thermal protection; performance requires testing.", content: <StepVisual step={3} /> },
];

const parts = [
  ["A", "Subsurface pod", "Houses protected payload components"],
  ["B", "Surface station", "Concept for solar power and communications"],
  ["C", "Connection tether", "Links the surface and subsurface elements"],
];

export function Innovation() {
  return (
    <Section id="nightroot">
      <SectionHeading eyebrow="02 / The innovation" title="Meet" em="NightRoot." summary="A compact subsurface pod concept that combines a proposed burrowing assembly with a surface support station." />
      <BlurFade inView>
        <h3 className="font-display mb-3 max-w-2xl text-2xl font-semibold md:text-3xl">Move critical technology below the surface.</h3>
        <p className="mb-10 max-w-2xl text-muted">
          NightRoot is designed around a proposed dual counter-rotating auger arrangement intended to help position a compact pod within lunar regolith. The surrounding soil would then act as an additional passive thermal barrier.
        </p>
      </BlurFade>
      <StickyScroll content={steps} />
      <p className="mt-3 text-xs text-muted">Schematic illustration of the concept — not a depiction of test results.</p>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {parts.map(([k, t, d], i) => (
          <BlurFade key={k} inView delay={i * 0.1}>
            <div className="relative h-full overflow-hidden rounded-2xl glass p-7">
              <span className="font-display text-4xl font-bold text-gold">{k}</span>
              <strong className="font-display mt-3 block text-sm uppercase tracking-[0.2em]">{t}</strong>
              <small className="mt-1 block text-muted">{d}</small>
              <BorderBeam size={120} duration={8 + i * 2} colorFrom="#ef7a62" colorTo="#f6b39f" />
            </div>
          </BlurFade>
        ))}
      </div>
    </Section>
  );
}
