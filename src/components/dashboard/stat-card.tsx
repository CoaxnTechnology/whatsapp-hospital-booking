import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "@/components/dashboard/animated-number";

const TONE_STYLES = {
  primary: {
    icon: "text-primary bg-primary/10",
    gradient: "from-primary/[0.07] dark:from-primary/[0.14]",
    accent: "bg-primary",
  },
  blue: {
    icon: "text-blue-600 bg-blue-500/10 dark:text-blue-400",
    gradient: "from-blue-500/[0.07] dark:from-blue-400/[0.14]",
    accent: "bg-blue-500",
  },
  amber: {
    icon: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
    gradient: "from-amber-500/[0.07] dark:from-amber-400/[0.14]",
    accent: "bg-amber-500",
  },
  green: {
    icon: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400",
    gradient: "from-emerald-500/[0.07] dark:from-emerald-400/[0.14]",
    accent: "bg-emerald-500",
  },
  rose: {
    icon: "text-rose-600 bg-rose-500/10 dark:text-rose-400",
    gradient: "from-rose-500/[0.07] dark:from-rose-400/[0.14]",
    accent: "bg-rose-500",
  },
  slate: {
    icon: "text-slate-600 bg-slate-500/10 dark:text-slate-400",
    gradient: "from-slate-500/[0.07] dark:from-slate-400/[0.14]",
    accent: "bg-slate-500",
  },
  violet: {
    icon: "text-violet-600 bg-violet-500/10 dark:text-violet-400",
    gradient: "from-violet-500/[0.07] dark:from-violet-400/[0.14]",
    accent: "bg-violet-500",
  },
  cyan: {
    icon: "text-cyan-600 bg-cyan-500/10 dark:text-cyan-400",
    gradient: "from-cyan-500/[0.07] dark:from-cyan-400/[0.14]",
    accent: "bg-cyan-500",
  },
} as const;

export type StatTone = keyof typeof TONE_STYLES;

/**
 * Shared stat tile for the hospital + super-admin overview pages — a staggered
 * fade/slide entrance (`index` drives the delay), a tone-tinted gradient wash
 * and top accent bar instead of a flat card, and an animated count-up number.
 */
export function StatCard({
  label,
  value,
  icon,
  tone,
  index = 0,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  tone: StatTone;
  index?: number;
}) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={cn(
        "group/stat relative overflow-hidden rounded-xl bg-card py-4 text-card-foreground ring-1 ring-foreground/10",
        "bg-gradient-to-br to-transparent",
        "animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-backwards",
        "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md",
        styles.gradient,
      )}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <span className={cn("absolute inset-x-0 top-0 h-[3px] opacity-80", styles.accent)} />
      <div className="flex min-w-0 items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-9", styles.icon)}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-xl font-semibold tabular-nums sm:text-2xl">
            <AnimatedNumber value={value} />
          </p>
          <p className="text-[11px] leading-tight text-muted-foreground sm:text-xs">{label}</p>
        </div>
      </div>
    </div>
  );
}
