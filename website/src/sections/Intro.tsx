import { TextReveal } from "@/components/ui/text-reveal";
import { Eyebrow } from "./shared";

export function Intro() {
  return (
    <section className="relative">
      <Eyebrow className="absolute left-6 top-20 z-10 md:left-[max(2.5rem,calc(50%-36rem))]">A different perspective</Eyebrow>
      <TextReveal className="h-[160vh]">
        What if the answer was already underfoot? Instead of protecting every system only from the surface, NightRoot explores moving selected equipment beneath it.
      </TextReveal>
    </section>
  );
}
