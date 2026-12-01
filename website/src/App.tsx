import { LiquidGlassFilter } from "@/components/ui/liquid-glass-filter";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { Opening } from "@/sections/Opening";
import { Hero } from "@/sections/Hero";
import { Intro } from "@/sections/Intro";
import { Challenge } from "@/sections/Challenge";
import { Innovation } from "@/sections/Innovation";
import { Engineering } from "@/sections/Engineering";
import { Applications } from "@/sections/Applications";
import { About } from "@/sections/About";

const navItems = [
  { name: "The Challenge", link: "#challenge" },
  { name: "NightRoot", link: "#nightroot" },
  { name: "Engineering", link: "#engineering" },
  { name: "Applications", link: "#applications" },
];

export default function App() {
  return (
    <>
      <LiquidGlassFilter />
      <Opening />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[9999] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <FloatingNav navItems={navItems} />
      <main id="main">
        <Hero />
        <Intro />
        <Challenge />
        <Innovation />
        <Engineering />
        <Applications />
        <About />
      </main>
    </>
  );
}
