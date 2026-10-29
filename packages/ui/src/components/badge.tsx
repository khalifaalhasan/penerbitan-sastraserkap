import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../utils/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-xs border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider transition-colors focus:outline-none focus:ring-1 focus:ring-ring",
  {
    variants: {
      variant: {
        default:
          "border-[#ccff00] bg-[#ccff00] text-[#0a0a0a]",
        secondary:
          "border-[#333333] bg-[#1a1a1a] text-[#e0e0e0]",
        destructive:
          "border-[#ff3333] bg-[#ff3333]/15 text-[#ff5555]",
        outline:
          "border-[#333333] bg-transparent text-[#e0e0e0]",
        success:
          "border-[#ccff00] bg-[#ccff00]/10 text-[#ccff00]",
        warning:
          "border-[#ffaa00] bg-[#ffaa00]/15 text-[#ffaa00]",
        info:
          "border-[#00f0ff] bg-[#00f0ff]/15 text-[#00f0ff]",
        purple:
          "border-[#a855f7] bg-[#a855f7]/15 text-[#d8b4fe]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
