import { GlowingEffect } from "@/components/ui/glowing-effect";
import { NumberTicker } from "@/components/ui/number-ticker";
import { BlurFade } from "@/components/ui/blur-fade";
import { Section, SectionHeading, Eyebrow } from "./shared";

const specs: { label: string; value: number | string; unit?: string }[] = [
  { label: "Project designation", value: "NRT—01" },
  { label: "Concept pod length", value: 280, unit: "mm" },
  { label: "Concept pod diameter", value: 80, unit: "mm" },
  { label: "Target burial depth", value: 300, unit: "mm" },
  { label: "Burrowing approach", value: "Dual auger" },
  { label: "Thermal approach", value: "Regolith shielding" },
];

const dev = [
  ["01", "CAD design", "Developing the pod envelope, component layout and assembly concept.", "In development"],
  ["02", "Physical prototype", "Planned prototype work to examine fit, assembly and basic mechanical behavior.", "Planned"],
  ["03", "Testing & iteration", "Future evaluation of movement, stability, energy use and thermal behavior under controlled conditions.", "Planned"],
];

function Glow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl glass p-7 ${className}`}>
      <GlowingEffect spread={40} glow disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
      <div className="relative">{children}</div>
    </div>
  );
}

export function Engineering() {
  return (
    <Section id="engineering">
      <SectionHeading eyebrow="03 / Engineering" title="Designed with" em="purpose." summary="The current dimensions define a starting envelope for CAD development. The design will evolve as components are modeled and evaluated." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {specs.map((s, i) => (
          <BlurFade key={s.label} inView delay={i * 0.06}>
            <Glow className="h-full">
              <span className="font-display text-[11px] uppercase tracking-[0.25em] text-muted">{s.label}</span>
              <div className="font-display mt-4 text-4xl font-bold text-cream">
                {typeof s.value === "number" ? <NumberTicker value={s.value} /> : s.value}
                {s.unit && <small className="ml-1 text-lg font-medium text-gold">{s.unit}</small>}
              </div>
            </Glow>
          </BlurFade>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">Preliminary concept parameters — subject to CAD refinement and engineering validation. These are not verified flight specifications.</p>

      <BlurFade inView>
        <div className="mt-16 rounded-3xl glass fluted p-8 md:p-14">
          <Eyebrow className="mb-5">Design philosophy</Eyebrow>
          <h3 className="font-display max-w-3xl text-3xl font-semibold leading-tight md:text-5xl">Make the environment part of the solution.</h3>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">
            NightRoot investigates whether subsurface placement can complement conventional thermal-management approaches. The engineering challenge is to determine whether the mechanical system can deploy reliably and whether the resulting thermal benefit justifies its mass, energy and complexity.
          </p>
        </div>
      </BlurFade>

      <div id="development" className="mt-16">
        <Eyebrow className="mb-6">Current development</Eyebrow>
        <div className="grid gap-4 md:grid-cols-3">
          {dev.map(([n, t, d, st], i) => (
            <BlurFade key={n} inView delay={i * 0.1}>
              <Glow className="h-full">
                <span className="font-display text-sm text-gold">{n}</span>
                <h4 className="font-display mt-2 text-xl font-semibold">{t}</h4>
                <p className="mt-3 text-sm leading-relaxed text-muted">{d}</p>
                <span className={`font-display mt-5 inline-block rounded-full border px-3 py-1 text-[10px] tracking-[0.2em] uppercase ${st === "In development" ? "border-gold text-gold" : "border-white/20 text-muted"}`}>{st}</span>
              </Glow>
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}
