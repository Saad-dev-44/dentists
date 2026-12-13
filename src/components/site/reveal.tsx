import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Entrance animation in pure CSS (no JavaScript, nothing waits for hydration):
 * - default: elements fade up as they scroll into view (scroll-driven
 *   animations; browsers without support simply show the content).
 * - `now`: plays immediately on first paint (above-the-fold content).
 * Content is always present and visible in the HTML.
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  now = false,
  className,
  as: Comp = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  now?: boolean;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const style = { "--reveal-y": `${y}px`, "--reveal-delay": `${delay}s` } as CSSProperties;
  return (
    <Comp className={cn(now ? "reveal-now" : "reveal", className)} style={style}>
      {children}
    </Comp>
  );
}
