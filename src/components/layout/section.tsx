import type { HTMLAttributes, ReactNode } from "react";
import { Container } from "@/components/common/container";

type SectionProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  tone?: "light" | "white" | "dark";
  containerClassName?: string;
};

const tones = {
  light: "bg-brand-off-white text-brand-black",
  white: "bg-white text-brand-black",
  dark: "bg-brand-dark-surface text-white",
};

export function Section({ children, tone = "light", containerClassName = "", className = "", ...props }: SectionProps) {
  return (
    <section className={`py-16 sm:py-20 lg:py-24 ${tones[tone]} ${className}`} {...props}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({ id, eyebrow, title, description, align = "left", className = "" }: SectionHeadingProps) {
  return (
    <header className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">{eyebrow}</p>}
      <h2 id={id} className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-7 text-brand-grey">{description}</p>}
    </header>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-brand-border ${className}`} />;
}
