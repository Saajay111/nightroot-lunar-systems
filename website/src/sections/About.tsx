import { ButtonWithIcon } from "@/components/ui/button-with-icon";
import { Marquee } from "@/components/ui/marquee";
import { LightSpeed } from "@/components/ui/light-speed";
import { FloatingPaths } from "@/components/ui/floating-paths";
import { BlurFade } from "@/components/ui/blur-fade";
import { Section, Eyebrow } from "./shared";

const disciplines = ["Engineering design", "Technical research", "Prototyping", "Business thinking", "CAD development", "Testing & iteration"];

export function About() {
  return (
    <>
      <div className="on-white relative isolate pb-px">
        <FloatingPaths position={-1} />
      <Section id="about" className="pb-10">
        <BlurFade inView>
          <Eyebrow className="mb-5">05 / About CryoCore</Eyebrow>
          <h2 className="font-display text-4xl font-bold leading-[1.05] md:text-6xl">Engineering for <em className="font-medium not-italic text-lemon">what comes next.</em></h2>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted">
            CryoCore Lunar Systems is a student-led team developing NightRoot (NRT-01) for the Conrad Challenge. Our work brings together engineering design, technical research, prototyping and business thinking to explore a new approach to lunar surface resilience.
          </p>
          <p className="font-display mt-8 max-w-3xl border-l-2 border-lemon pl-5 text-sm uppercase tracking-[0.15em] text-cream/90">
            Our mission <span className="mt-1 block normal-case tracking-normal text-muted">Investigate practical technologies that could help make extended lunar exploration more resilient.</span>
          </p>
        </BlurFade>
      </Section>

      <div className="border-y border-white/10 py-4">
        <Marquee reverse className="[--duration:35s]">
          {disciplines.map((d) => (
            <span key={d} className="font-display px-6 text-2xl font-semibold text-cream/25 md:text-4xl">{d} <span className="text-lemon/60">✦</span></span>
          ))}
        </Marquee>
      </div>
      </div>

      <section id="contact" className="relative overflow-hidden px-6 py-32 text-center">
        <LightSpeed className="opacity-90" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(12,27,72,0.9),rgba(12,27,72,0.55)_38%,transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 [background:linear-gradient(to_bottom,#0c1b48,transparent_22%,transparent_78%,#0c1b48)]" />
        <div className="relative">
          <Eyebrow className="mb-6 justify-center">Let's explore what's possible</Eyebrow>
          <h2 className="font-display text-4xl font-bold leading-[1.05] md:text-7xl">The future of lunar<br /><em className="font-medium not-italic text-lemon">exploration starts here.</em></h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">Follow the development of NightRoot as the concept moves through design, prototyping and evaluation.</p>
          <div className="mt-10 flex justify-center">
            <ButtonWithIcon href="https://github.com/Saajay111/nightroot-lunar-systems" newTab>View project on GitHub</ButtonWithIcon>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10 text-center md:px-12">
        <div className="font-display mb-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs tracking-[0.2em] text-muted">
          <span className="text-lemon">✦ CRYOCORE LUNAR SYSTEMS</span>
          <span>NIGHTROOT (NRT—01) · CONRAD CHALLENGE</span>
          <a href="#home" className="hover:text-lemon-light">BACK TO TOP ↑</a>
        </div>
        <p className="mx-auto max-w-3xl text-xs leading-relaxed text-muted/80">
          © {new Date().getFullYear()} CryoCore Lunar Systems. Student innovation project. NightRoot is a concept under development; proposed capabilities and design parameters have not been experimentally validated.
        </p>
      </footer>
    </>
  );
}
