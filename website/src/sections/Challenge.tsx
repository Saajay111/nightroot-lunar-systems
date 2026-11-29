import { Moon, Thermometer, Weight } from "lucide-react";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Marquee } from "@/components/ui/marquee";
import { Section, SectionHeading } from "./shared";

const constraints = ["Mass", "Power", "Thermal range", "Reliability", "Integration", "Energy budget"];

export function Challenge() {
  return (
    <Section id="challenge">
      <SectionHeading eyebrow="01 / The challenge" title="A harsh environment." em="A demanding mission." summary="Long-duration lunar operations require systems that can withstand extended periods without sunlight and extreme environmental conditions." />
      <BentoGrid className="auto-rows-[22rem] lg:grid-cols-3">
        <BentoCard
          name="A long period in darkness"
          Icon={Moon}
          description="A lunar night lasts roughly two Earth weeks at locations with a normal day-night cycle. Without sunlight, surface systems face a difficult power and thermal environment."
          href="#nightroot" cta="See the approach"
          className="lg:col-span-2"
          background={
            <div className="absolute inset-0 flex items-start justify-end p-8">
              <div className="font-display text-right leading-none">
                <span className="text-[7rem] font-bold text-gold md:text-[10rem]">~<NumberTicker value={14} className="text-gold" /></span>
                <span className="block text-sm uppercase tracking-[0.3em] text-muted">Earth days of night</span>
              </div>
              <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
            </div>
          }
        />
        <BentoCard
          name="Protecting sensitive systems"
          Icon={Thermometer}
          description="Electronics, batteries and instruments must stay within allowable temperatures — and thermal protection adds mass, power demand and complexity."
          href="#engineering" cta="Engineering"
          className="lg:col-span-1"
          background={
            <div className="absolute inset-0 grid place-items-center pb-24">
              {[0, 1, 2].map((i) => (
                <span key={i} className="absolute rounded-full border border-gold/30" style={{ width: 90 + i * 70, height: 90 + i * 70, animation: `float ${6 + i}s ease-in-out infinite` }} />
              ))}
            </div>
          }
        />
        <BentoCard
          name="Making every kilogram count"
          Icon={Weight}
          description="New protection strategies must be judged on performance and on mass, energy, reliability and integration."
          href="#nightroot" cta="How NightRoot fits"
          className="lg:col-span-3"
          background={
            <Marquee pauseOnHover className="absolute top-6 [--duration:30s]">
              {constraints.map((c) => (
                <span key={c} className="font-display rounded-full border border-white/10 bg-white/5 px-6 py-3 text-lg text-cream/80">{c}</span>
              ))}
            </Marquee>
          }
        />
      </BentoGrid>
      <p className="mt-6 text-xs text-muted">
        Background: <a className="underline hover:text-gold-light" href="https://science.nasa.gov/moon/" target="_blank" rel="noreferrer">NASA — Moon</a>. Conditions vary by location, terrain and mission design.
      </p>
    </Section>
  );
}
