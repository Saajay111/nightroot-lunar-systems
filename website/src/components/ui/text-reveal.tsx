import {
  useRef,
  type ComponentPropsWithoutRef,
  type FC,
  type ReactNode,
} from "react"
import { motion, MotionValue, useScroll, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface TextRevealProps extends ComponentPropsWithoutRef<"div"> {
  children: string
  /** Rendered centered above the text, inside the sticky stage. */
  eyebrow?: ReactNode
  /** Full-stage backdrop (e.g. an animated canvas), rendered behind the text. */
  backdrop?: ReactNode
  /** Rendered centered below the text, inside the sticky stage. */
  footer?: ReactNode
  /** Overrides the default (large) text size classes. */
  textClassName?: string
}

export const TextReveal: FC<TextRevealProps> = ({ children, className, eyebrow, backdrop, footer, textClassName }) => {
  const sectionRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
  })

  if (typeof children !== "string") {
    throw new Error("TextReveal: children must be a string")
  }

  const words = children.split(" ")

  return (
    <div ref={sectionRef} className={cn("relative z-0 h-[200vh]", className)}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden bg-transparent">
        {backdrop}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
          {eyebrow}
          <span
            className={cn(
              "flex flex-wrap justify-center p-5 text-2xl font-bold text-black/20 md:p-8 md:text-3xl lg:p-10 lg:text-4xl xl:text-5xl dark:text-white/75",
              textClassName
            )}
          >
            {words.map((word, i) => {
              const start = i / words.length
              const end = start + 1 / words.length
              return (
                <Word key={i} progress={scrollYProgress} range={[start, end]}>
                  {word}
                </Word>
              )
            })}
          </span>
          {footer}
        </div>
      </div>
    </div>
  )
}

interface WordProps {
  children: ReactNode
  progress: MotionValue<number>
  range: [number, number]
}

const Word: FC<WordProps> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1])
  return (
    <span className="xl:lg-3 relative mx-1 lg:mx-1.5">
      <span className="absolute opacity-30">{children}</span>
      <motion.span
        style={{ opacity: opacity }}
        className={"text-black dark:text-white"}
      >
        {children}
      </motion.span>
    </span>
  )
}
