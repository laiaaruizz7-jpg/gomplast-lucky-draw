import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva("event-button", {
  variants: {
    variant: {
      primary: "event-button-primary",
      secondary: "event-button-secondary",
      ghost: "event-button-ghost",
      danger: "event-button-danger",
    },
    size: {
      default: "event-button-default",
      large: "event-button-large",
      small: "event-button-small",
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "default",
  },
});

interface EventButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export function EventButton({ className, variant, size, type = "button", ...props }: EventButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
