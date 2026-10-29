import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xs text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-2 border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] uppercase tracking-wider hover:bg-[#bde600] hover:border-[#bde600] shadow-[2px_2px_0px_rgba(255,255,255,0.2)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        destructive:
          "border-2 border-[#ff3333] bg-[#ff3333] text-white uppercase tracking-wider hover:bg-[#e62222] shadow-[2px_2px_0px_rgba(255,255,255,0.2)]",
        outline:
          "border-2 border-[#333333] bg-[#111111] text-[#f4f4f0] hover:border-[#ccff00] hover:text-[#ccff00]",
        secondary:
          "border-2 border-[#333333] bg-[#1a1a1a] text-[#f4f4f0] hover:bg-[#222222]",
        ghost: "hover:bg-[#1a1a1a] hover:text-[#ccff00]",
        link: "text-[#ccff00] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-8 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
