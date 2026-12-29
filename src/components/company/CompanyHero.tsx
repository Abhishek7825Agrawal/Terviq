import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Container } from "@/components/common/container";

type CompanyHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  accent?: "blue" | "dark";
};

export function CompanyHero({
  eyebrow,
  title,
  description,
  primaryHref = "/#contact",
  primaryLabel = "Start a conversation",
  secondaryHref,
  secondaryLabel,
  accent = "blue",
}: CompanyHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-black text-white">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-2/3 bg-[radial-gradient(ellipse_at_75%_35%,rgba(23,102,213,0.28),transparent_60%)]" />
      <Container className="grid min-h-[27rem] items-end gap-10 pb-16 pt-14 sm:min-h-[32rem] sm:pb-20 sm:pt-16 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16 lg:py-24">
        <div className="max-w-4xl">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-brand-blue">{eyebrow}</p>
          <h1 className="max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">{description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={primaryHref}>{primaryLabel} <ArrowRight aria-hidden="true" className="size-4" /></Button>
            {secondaryHref && secondaryLabel && <Button href={secondaryHref} variant="outline" className="border-white/20 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white">{secondaryLabel}</Button>}
          </div>
        </div>
        <Link href="#page-content" className={`hidden size-16 place-items-center rounded-full border border-white/20 text-white/70 transition hover:border-brand-blue hover:text-white lg:grid ${accent === "dark" ? "bg-white/5" : "bg-brand-blue/10"}`} aria-label="Scroll to page content">
          <ArrowDown aria-hidden="true" className="size-5" />
        </Link>
      </Container>
    </section>
  );
}
