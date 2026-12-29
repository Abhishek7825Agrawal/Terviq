import { LoaderCircle } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "text";
type ButtonSize = "sm" | "md" | "lg";

type SharedProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
};

type ButtonProps = SharedProps &
  (Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string } | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never }));

const variants: Record<ButtonVariant, string> = {
  primary: "border-brand-blue bg-brand-blue text-white hover:border-brand-blue-hover hover:bg-brand-blue-hover",
  secondary: "border-brand-black bg-brand-black text-white hover:border-brand-dark-surface hover:bg-brand-dark-surface",
  outline: "border-brand-border bg-white text-brand-black hover:border-brand-blue hover:text-brand-blue",
  text: "border-transparent bg-transparent text-brand-blue hover:bg-brand-blue/5",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 text-sm",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-base",
};

const baseClass = "inline-flex items-center justify-center gap-2 rounded-lg border font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:pointer-events-none disabled:opacity-50";

export function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    loading = false,
    className = "",
    href,
    ...elementProps
  } = props;
  const classes = `${baseClass} ${variants[variant]} ${sizes[size]} ${className}`;
  const content = (
    <>
      {loading && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {loading && <span className="sr-only">Loading</span>}
      {children}
    </>
  );

  if (href) {
    return (
      <a {...(elementProps as AnchorHTMLAttributes<HTMLAnchorElement>)} className={classes} href={href} aria-busy={loading || undefined}>
        {content}
      </a>
    );
  }

  const buttonProps = elementProps as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      {...buttonProps}
      className={classes}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading || undefined}
    >
      {content}
    </button>
  );
}
