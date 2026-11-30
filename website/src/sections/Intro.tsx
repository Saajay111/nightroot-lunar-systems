import { TextReveal } from "@/components/ui/text-reveal";
import { BackgroundAsciiDither } from "@/components/ui/background-ascii-dither";
import { Eyebrow } from "./shared";

export function Intro() {
  return (
    <section className="relative">
      <TextReveal
        className="h-[180vh]"
        eyebrow={<Eyebrow className="mb-2 justify-center">A different perspective</Eyebrow>}
        backdrop={
          <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
            <BackgroundAsciiDither />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,27,52,0.85),transparent_62%)]" />
          </div>
        }
      >
        What if the answer was already underfoot? Instead of protecting every system only from the surface, NightRoot explores moving selected equipment beneath it.
      </TextReveal>
    </section>
  );
}
