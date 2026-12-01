import { motion } from "motion/react";
import { Moon, Thermometer, Weight } from "lucide-react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { HeroTextRingFunnel } from "@/components/ui/hero-text-ring-funnel";
import { Marquee } from "@/components/ui/marquee";
import { HorizontalTimeline, type TimelineItem } from "@/components/ui/horizontal-timeline";
import { BlurFade } from "@/components/ui/blur-fade";
import { Section } from "./shared";

const constraints = ["Mass", "Power", "Thermal range", "Reliability", "Integration", "Energy budget"];

const narrative: TimelineItem[] = [
  { Icon: Thermometer, t: "Protecting sensitive systems", d: "Electronics, batteries and instruments must stay within allowable temperatures — and thermal protection adds mass, power demand and complexity.", href: "#engineering", cta: "Engineering" },
  { Icon: Weight, t: "Making every kilogram count", d: "New protection strategies must be judged on performance and on mass, energy, reliability and integration.", href: "#nightroot", cta: "How NightRoot fits" },
].map(({ Icon, t, d, href, cta }) => ({
  key: t,
  content: (
    <>
      <Icon className="mb-4 h-7 w-7 text-lemon" strokeWidth={1.3} />
      <h3 className="font-display text-xl font-semibold text-cream md:text-2xl">{t}</h3>
      <p className="mt-3 max-w-md leading-relaxed text-muted">{d}</p>
      <a href={href} className="group mt-5 inline-flex items-center gap-2 text-sm font-medium text-lemon">{cta} <span className="transition-transform duration-300 group-hover:translate-x-1">→</span></a>
    </>
  ),
}));

export function Challenge() {
  return (
    <>
      {/* hero stat — full-bleed, no card */}
      <div id="challenge" className="relative left-1/2 flex min-h-screen w-screen -translate-x-1/2 flex-col items-center justify-center overflow-hidden px-6 py-14 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(98,167,234,0.34),rgba(98,167,234,0.12)_45%,transparent_68%)] blur-2xl" />
        <HeroTextRingFunnel  />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(12,27,72,0.75),transparent_55%)]" />
        <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-15%" }} transition={{ duration: 1, ease: "easeOut" }} className="relative">
          <div className="font-display flex items-start justify-center leading-[0.8]">
            <span className="mt-[0.18em] text-[clamp(2.5rem,7vw,6rem)] font-bold text-lemon">~</span>
            <NumberTicker value={14} className="bg-gradient-to-b from-cream via-lemon-light to-lemon bg-clip-text text-[clamp(5.5rem,17vw,13rem)] font-bold !text-transparent" />
          </div>
          <span className="font-display mt-3 block text-[11px] uppercase tracking-[0.45em] text-cream/80 md:text-xs">Earth days of night</span>
        </motion.div>
        <BlurFade inView delay={0.2} className="relative mt-8 max-w-lg">
          <span className="mb-3 flex items-center justify-center gap-3 text-lemon"><Moon className="h-4 w-4" strokeWidth={1.4} /><span className="h-px w-12 bg-lemon/60" /></span>
          <h3 className="font-display text-xl font-semibold text-cream md:text-2xl">A long period in darkness</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">A lunar night lasts roughly two Earth weeks at locations with a normal day-night cycle. Without sunlight, surface systems face a difficult power and thermal environment.</p>
          <a href="#nightroot" className="group mt-5 inline-flex items-center gap-2 text-sm font-medium text-lemon">See the approach <span className="transition-transform duration-300 group-hover:translate-x-1">→</span></a>
        </BlurFade>
      </div>

      <HorizontalTimeline items={narrative} itemWidth="min(78vw, 30rem)" className="pb-4" />

      {/* edge-to-edge moving headline */}
      <div className="mt-16 w-full border-y border-white/10 py-5">
        <Marquee pauseOnHover repeat={4} className="[--duration:30s] [--gap:3rem]">
          {constraints.map((c) => (
            <span key={c} className="font-display flex items-center gap-12 text-3xl font-light tracking-wide text-cream/80 md:text-5xl">{c}<span className="text-lemon/70">✦</span></span>
          ))}
        </Marquee>
      </div>

      <Section className="pt-0 md:pt-0">
        <p className="mt-6 text-xs text-muted">
          Background: <a className="underline hover:text-lemon-light" href="https://science.nasa.gov/moon/" target="_blank" rel="noreferrer">NASA — Moon</a>. Conditions vary by location, terrain and mission design.
        </p>
      </Section>
    </>
  );
}
