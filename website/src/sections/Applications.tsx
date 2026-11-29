import { HoverEffect } from "@/components/ui/card-hover-effect";
import { Section, SectionHeading } from "./shared";

const items = [
  { title: "Scientific payloads", description: "A potential protection approach to evaluate for selected instruments and electronics.", link: "#about" },
  { title: "Lunar payload developers", description: "A concept for teams exploring new ways to protect equipment on the lunar surface.", link: "#about" },
  { title: "University missions", description: "A platform for investigating subsurface deployment and lunar environmental engineering.", link: "#about" },
];

export function Applications() {
  return (
    <Section id="applications">
      <SectionHeading eyebrow="04 / Potential applications" title="Built around the needs of" em="lunar exploration." />
      <HoverEffect items={items} />
      <p className="text-xs text-muted">These are potential use cases, not confirmed customers, partnerships or validated market demand.</p>
    </Section>
  );
}
