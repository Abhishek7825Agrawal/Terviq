import type { HTMLAttributes } from "react";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "technology" | "category" | "status";
};

const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  technology: "border-brand-border bg-white text-brand-black",
  category: "border-brand-blue/20 bg-brand-blue/5 text-brand-blue",
  status: "border-state-success-border bg-state-success-bg text-state-success",
};

export function Badge({ variant = "technology", className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold leading-5 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
