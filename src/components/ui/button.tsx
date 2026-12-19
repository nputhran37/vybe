import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm transition-colors cursor-pointer disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-slate focus-visible:outline-offset-2",
  {
    variants: {
      variant: {
        primary: "bg-ink text-cream hover:bg-black disabled:bg-taupe disabled:text-cream",
        cream: "bg-cream text-ink hover:bg-sand disabled:bg-slate disabled:text-cream",
        outline:
          "border border-ink bg-transparent text-ink hover:bg-ink hover:text-cream",
        outlineLight:
          "border border-slate bg-transparent text-sand hover:border-cream hover:text-cream",
        subtle:
          "border border-taupe bg-transparent text-ink hover:border-ink",
        ghost: "bg-transparent text-ink hover:bg-sand/60",
        link: "bg-transparent p-0 text-slate underline underline-offset-2 hover:text-ink",
      },
      size: {
        default: "px-5 py-2.5 min-h-[42px]",
        sm: "px-3.5 py-1.5 text-xs min-h-[34px]",
        lg: "px-6 py-4 text-base font-semibold min-h-[52px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";
