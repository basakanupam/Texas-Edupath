import * as React from "react";
import { cn } from "@/lib/utils";

export const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-[18px] bg-[#172033]/90 border border-slate-700/45 shadow-lg shadow-black/20",
      className
    )}
    {...props}
  />
));
Card.displayName = "Card";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-xl border border-slate-700/70 bg-[#0B1221] px-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/70 transition-colors focus-visible:outline-none focus-visible:border-[#22D3EE] focus-visible:ring-1 focus-visible:ring-[#22D3EE] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-xl border border-slate-700/70 bg-[#0B1221] px-3.5 py-2 text-sm text-[#F8FAFC] transition-colors focus-visible:outline-none focus-visible:border-[#22D3EE] focus-visible:ring-1 focus-visible:ring-[#22D3EE]",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";

export function ProgressBar({
  value,
  className,
  barClassName,
  label,
}: {
  value: number;
  className?: string;
  barClassName?: string;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-slate-800/90",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-gradient-to-r from-[#22D3EE] via-[#60A5FA] to-[#8B5CF6] transition-all duration-300",
          barClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
