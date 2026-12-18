import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors border",
  {
    variants: {
      variant: {
        cyan: "bg-[#22D3EE]/12 text-[#22D3EE] border-[#22D3EE]/30",
        violet: "bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/35",
        blue: "bg-[#60A5FA]/12 text-[#93C5FD] border-[#60A5FA]/30",
        emerald: "bg-emerald-500/12 text-emerald-300 border-emerald-500/30",
        amber: "bg-amber-500/12 text-amber-300 border-amber-500/30",
        slate: "bg-slate-800/80 text-[#94A3B8] border-slate-700/80",
      },
    },
    defaultVariants: {
      variant: "slate",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
