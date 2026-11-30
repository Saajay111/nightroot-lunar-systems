import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

/** Pill button whose arrow chip slides across and flips side on hover. Renders a link when `href` is given. */
export function ButtonWithIcon({ children, href, newTab = false }: { children: ReactNode; href: string; newTab?: boolean }) {
  return (
    <Button
      asChild
      className="relative text-sm font-medium rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit overflow-hidden cursor-pointer"
    >
      <a href={href} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        <span className="relative z-10 transition-all duration-500">{children}</span>
        <div className="absolute right-1 w-10 h-10 bg-background text-foreground rounded-full flex items-center justify-center transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
          <ArrowUpRight size={16} />
        </div>
      </a>
    </Button>
  );
}

export default ButtonWithIcon;
