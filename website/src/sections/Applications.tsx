import { motion } from "motion/react";
import { Section, SectionHeading } from "./shared";

const items = [
  { title: "Scientific payloads", description: "A potential protection approach to evaluate for selected instruments and electronics.", link: "#about" },
  { title: "Lunar payload developers", description: "A concept for teams exploring new ways to protect equipment on the lunar surface.", link: "#about" },
  { title: "University missions", description: "A platform for investigating subsurface deployment and lunar environmental engineering.", link: "#about" },
];

export function Applications() {
  return (
    <section id="applications" className="relative bg-glacier text-navy">
    <Section>
      <SectionHeading eyebrow="04 / Potential applications" title="Built around the needs of" em="lunar exploration." tone="glacier" />
      <div className="border-t border-navy/30">
        {items.map((it, i) => (
          <motion.a key={it.title} href={it.link} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8%" }} transition={{ duration: 0.6, delay: i * 0.08 }}
            className="group relative grid items-baseline gap-3 border-b border-navy/30 py-8 md:grid-cols-[5rem_1.1fr_1fr_3rem] md:gap-8 md:py-10">
            <span className="absolute bottom-[-1px] left-0 h-0.5 w-0 bg-navy transition-all duration-700 group-hover:w-full" />
            <span className="font-display text-sm font-bold">0{i + 1}</span>
            <h3 className="font-display text-3xl font-bold text-navy transition-transform duration-500 group-hover:translate-x-2 md:text-4xl">{it.title}</h3>
            <p className="max-w-md font-medium leading-relaxed">{it.description}</p>
            <span className="text-2xl text-navy transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 md:text-right">↗</span>
          </motion.a>
        ))}
      </div>
      <p className="mt-6 text-xs font-medium">These are potential use cases, not confirmed customers, partnerships or validated market demand.</p>
    </Section>
    </section>
  );
}
