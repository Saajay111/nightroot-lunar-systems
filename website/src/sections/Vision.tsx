import { BlurFade } from "@/components/ui/blur-fade";
import { Eyebrow, Section } from "./shared";

type Source = { label: string; href: string };

const argument: { n: string; claim: string; body: string; stat?: string; statLabel?: string; sources: Source[] }[] = [
  {
    n: "01",
    claim: "The lunar night is the hard part.",
    stat: "385 K → 101 K",
    statLabel: "Equatorial surface, local noon to midnight (≈ 112 °C to −172 °C)",
    body: "Orbiter measurements show the equatorial surface swinging from about 385 K at local noon to about 101 K at midnight. Systems that survive the day are then asked to survive a night roughly two Earth weeks long.",
    sources: [
      { label: "Vasavada et al. 2012, JGR Planets (Diviner)", href: "https://doi.org/10.1029/2011JE003987" },
      { label: "NASA — Moon", href: "https://science.nasa.gov/moon/" },
    ],
  },
  {
    n: "02",
    claim: "The ground is a steadier neighbour than the surface.",
    stat: "≈ 250 K",
    statLabel: "Apollo 15 & 17 probes, roughly 1 m down (≈ −20 °C, diurnal mean)",
    body: "Diviner night-time data are best fit by regolith whose thermal conductivity rises about eightfold within several centimetres of the surface — a loose, insulating top layer. Heat-flow probes left by Apollo 15 and 17 recorded subsurface temperatures near 250 K, far steadier than the surface above.",
    sources: [
      { label: "Vasavada et al. 2012", href: "https://doi.org/10.1029/2011JE003987" },
      { label: "Langseth et al. 1976, Apollo 15 & 17 heat flow", href: "https://ntrs.nasa.gov/api/citations/19760026028/downloads/19760026028.pdf" },
      { label: "Nagihara et al. 2018, restored Apollo data", href: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018JE005579" },
    ],
  },
  {
    n: "03",
    claim: "Surviving the night the hard way is costly.",
    stat: "1 lunar day",
    statLabel: "Design life of Chandrayaan-3's rover, launched without heaters",
    body: "Chandrayaan-3's lander and rover carried no heaters and were built to work through a single lunar day; their survival of the night was left to chance. Heaters and extra insulation add mass and power — exactly what small lunar payloads have the least of.",
    sources: [{ label: "Space.com — Chandrayaan-3 and the lunar night", href: "https://www.space.com/india-chandrayaan-3-no-heaters-lunar-night-survival" }],
  },
];

const values = [
  ["Evidence before enthusiasm", "Every number on this site carries a source or a disclaimer. If we can’t cite it, we don’t claim it."],
  ["Use the environment before fighting it", "Regolith is free mass that is already there. Whether burrowing costs less energy than it saves is the question we intend to measure."],
  ["Say what is unproven", "CryoCore is a concept. Our 30 cm target is a design goal, not a result, and we label it that way."],
  ["Build small, learn early", "A 280 × 80 mm pod is cheap to model, print and test, so we can be wrong quickly and fix it."],
];

export function Vision() {
  return (
    <Section id="vision" className="pb-10 pt-24 md:pt-32">
      <BlurFade inView>
        <Eyebrow className="mb-5">05 / Mission, vision &amp; values</Eyebrow>
        <h2 className="font-display max-w-4xl text-4xl font-bold leading-[1.05] md:text-6xl">
          A Moon where equipment doesn’t have to <em className="font-medium not-italic text-lemon">fight the night alone.</em>
        </h2>
        <p className="font-display mt-8 max-w-3xl border-l-2 border-lemon pl-5 text-sm uppercase tracking-[0.15em] text-cream/90">
          Our mission <span className="mt-1 block normal-case tracking-normal text-muted">Investigate practical technologies that could help make extended lunar exploration more resilient.</span>
        </p>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted">Our vision rests on three claims. Here is each one, with the evidence behind it.</p>
      </BlurFade>

      <ol className="mt-14 border-t border-white/15">
        {argument.map((a, i) => (
          <li key={a.n}>
            <BlurFade inView delay={i * 0.08}>
              <div className="grid gap-6 border-b border-white/15 py-10 md:grid-cols-[4rem_1fr_1.1fr] md:gap-10">
                <span className="font-display text-sm font-bold text-lemon">{a.n}</span>
                <div>
                  <h3 className="font-display text-2xl font-semibold leading-tight text-cream md:text-3xl">{a.claim}</h3>
                  {a.stat && (
                    <p className="mt-6">
                      <span className="font-display block text-4xl font-bold text-lemon md:text-5xl">{a.stat}</span>
                      <span className="mt-2 block text-xs uppercase tracking-[0.18em] text-muted">{a.statLabel}</span>
                    </p>
                  )}
                </div>
                <div>
                  <p className="leading-relaxed text-muted">{a.body}</p>
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Sources:{" "}
                    {a.sources.map((s, k) => (
                      <span key={s.href}>
                        {k > 0 && " · "}
                        <a className="underline underline-offset-2 hover:text-lemon" href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </BlurFade>
          </li>
        ))}
      </ol>

      <BlurFade inView>
        <div className="mt-10 border-l-2 border-lemon pl-5">
          <p className="font-display text-sm uppercase tracking-[0.15em] text-cream/90">What we haven’t shown yet</p>
          <p className="mt-2 max-w-3xl leading-relaxed text-muted">
            None of the evidence above proves CryoCore works. It shows the idea is worth testing. How much temperature swing remains at our 30 cm target depth, and whether that benefit outweighs the mass and energy of burrowing, are open questions. CAD, prototyping and controlled testing are how we will answer them.
          </p>
        </div>
      </BlurFade>

      <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-white/15 bg-white/15 md:grid-cols-2">
        {values.map(([t, d], i) => (
          <BlurFade key={t} inView delay={i * 0.08} className="bg-[var(--color-navy)]">
            <div className="h-full p-8 md:p-10">
              <span className="font-display text-sm font-bold text-lemon">0{i + 1}</span>
              <h4 className="font-display mt-3 text-xl font-semibold text-cream md:text-2xl">{t}</h4>
              <p className="mt-3 leading-relaxed text-muted">{d}</p>
            </div>
          </BlurFade>
        ))}
      </div>
    </Section>
  );
}
