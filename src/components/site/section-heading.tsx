import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "start",
  className,
  invert = false,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: "start" | "center";
  className?: string;
  invert?: boolean;
}) {
  return (
    <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <span className={cn("eyebrow", invert && "border-white/15 bg-white/10 text-white")}>{eyebrow}</span>}
      <h2 className={cn("h-section mt-4", invert && "text-white")}>{title}</h2>
      {subtitle && <p className={cn("lead mt-4", invert && "text-white/70", align === "center" && "mx-auto max-w-2xl")}>{subtitle}</p>}
    </Reveal>
  );
}
