import type { ReactNode } from "react";
import { BlurFade } from "@/components/ui/blur-fade";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("font-display flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-gold", className)}>
      <span className="h-px w-10 bg-gold" /> {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, em, summary }: { eyebrow: string; title: ReactNode; em: string; summary?: string }) {
  return (
    <div className="mb-14 grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
      <BlurFade inView>
        <Eyebrow className="mb-5">{eyebrow}</Eyebrow>
        <h2 className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          {title} <em className="font-medium not-italic text-gold">{em}</em>
        </h2>
      </BlurFade>
      {summary && (
        <BlurFade inView delay={0.15}>
          <p className="max-w-md text-lg leading-relaxed text-muted">{summary}</p>
        </BlurFade>
      )}
    </div>
  );
}

export const Section = ({ id, children, className }: { id?: string; children: ReactNode; className?: string }) => (
  <section id={id} className={cn("relative mx-auto w-full max-w-7xl px-6 py-20 md:px-10 md:py-24", className)}>
    {children}
  </section>
);
