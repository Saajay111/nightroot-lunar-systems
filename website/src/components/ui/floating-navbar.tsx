"use client";
import React, { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { useActiveSection } from "@/lib/use-active-section";

/**
 * Floating glass status bar: appears once the hero has scrolled away, tracks the section
 * you're in (sliding highlight + live status dot) and keeps a CTA at the end.
 */
export const FloatingNav = ({
  navItems,
  className,
}: {
  navItems: { name: string; link: string; icon?: React.ReactNode }[];
  className?: string;
}) => {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const active = useActiveSection(navItems.map((n) => n.link.slice(1)).concat("about"));

  useMotionValueEvent(scrollY, "change", (y) => {
    const hero = document.getElementById("home");
    const end = hero ? hero.offsetHeight - window.innerHeight * 0.6 : 600;
    setVisible(y > end);
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={cn("fixed inset-x-0 top-5 z-[5000] mx-auto flex max-w-fit px-2", className)}
        >
          <nav aria-label="Section navigation" className="flex items-center gap-1 rounded-full border border-white/15 bg-navy/85 py-1.5 pl-4 pr-1.5 shadow-[0_10px_30px_rgba(4,10,32,0.35)] backdrop-blur-md">
            <span className="mr-2 hidden items-center gap-2 border-r border-white/10 pr-4 sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lemon/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lemon" />
              </span>
              <span className="font-display text-[10px] tracking-[0.25em] text-cream/70">NRT—01</span>
            </span>
            {navItems.map((n) => {
              const on = active === n.link.slice(1);
              return (
                <a key={n.link} href={n.link} aria-current={on ? "true" : undefined}
                  className={cn("relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-300", on ? "text-cream" : "text-muted hover:text-cream")}>
                  {on && <motion.span layoutId="floating-nav-active" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 rounded-full bg-white/12 ring-1 ring-inset ring-lemon/40" />}
                  <span className="relative hidden sm:block">{n.name}</span>
                  <span className="relative block sm:hidden">{n.icon ?? n.name.slice(0, 3)}</span>
                </a>
              );
            })}
            <a href="#about" className="ml-1 rounded-full bg-lemon px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-lemon-light">Our Team</a>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
