import { ArrowRight, ChevronRight, CircleDot } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Container } from "@/components/common/container";
import type { ServiceVisual } from "@/config/services";

type ServiceHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  visual: ServiceVisual;
  currentPage: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

const shapes: Record<ServiceVisual, string> = {
  web: "rounded-[2rem] rotate-3",
  commerce: "rounded-full -rotate-6",
  mobile: "rounded-[2.5rem] rotate-6",
  custom: "rounded-3xl rotate-45",
  api: "rounded-full rotate-12",
  data: "rounded-[1.5rem] -rotate-3",
  maintenance: "rounded-2xl rotate-6",
  security: "rounded-[2.25rem] -rotate-6",
  assessment: "rounded-full rotate-3",
  audit: "rounded-2xl -rotate-12",
  training: "rounded-[1.75rem] rotate-3",
};

const visualLabels: Record<ServiceVisual, string> = {
  web: "Structure · Content · Experience",
  commerce: "Browse · Choose · Purchase",
  mobile: "People · Tasks · Platforms",
  custom: "Requirements · Design · Build",
  api: "Interfaces · Services · Data",
  data: "Model · Connect · Maintain",
  maintenance: "Review · Update · Support",
  security: "Authorize · Assess · Report",
  assessment: "Scope · Observe · Prioritize",
  audit: "Criteria · Evidence · Review",
  training: "Understand · Practice · Discuss",
};

function ServiceVisualPanel({ icon: Icon, visual, title }: Pick<ServiceHeroProps, "icon" | "visual" | "title">) {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[1.1/1] w-full max-w-[520px] overflow-hidden rounded-[2rem] border border-brand-border bg-brand-dark-surface p-6 shadow-xl shadow-brand-black/10 sm:p-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="absolute -right-20 -top-20 size-64 rounded-full bg-brand-blue/20 blur-3xl" />
      <div className="absolute inset-7 rounded-[1.5rem] border border-white/10 sm:inset-10" />
      <div className={`absolute left-1/2 top-1/2 size-[52%] -translate-x-1/2 -translate-y-1/2 border border-white/15 ${shapes[visual]}`} />
      <div className="absolute left-1/2 top-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl bg-brand-blue shadow-lg shadow-brand-blue/30 sm:size-28">
        <Icon className="size-11 text-white sm:size-12" strokeWidth={1.5} />
      </div>
      <div className="absolute left-5 top-5 flex max-w-[70%] items-center gap-2 rounded-xl border border-white/10 bg-brand-dark-surface/90 px-3 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur sm:left-8 sm:top-8 sm:px-4 sm:py-3">
        <CircleDot className="size-4 shrink-0 text-brand-blue" /> <span className="truncate">{title}</span>
      </div>
      <div className="absolute bottom-5 left-1/2 w-max max-w-[calc(100%-2.5rem)] -translate-x-1/2 rounded-full border border-white/10 bg-brand-dark-surface/90 px-4 py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-white/70 shadow-lg backdrop-blur sm:bottom-8 sm:text-xs sm:tracking-[0.15em]">
        {visualLabels[visual]}
      </div>
    </div>
  );
}

export function ServiceHero({ eyebrow, title, description, icon, visual, currentPage, secondaryHref = "/services", secondaryLabel = "Explore all services" }: ServiceHeroProps) {
  return (
    <section className="bg-white">
      <Container className="pb-14 pt-8 sm:pb-20 sm:pt-10 lg:pb-24">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-brand-grey sm:text-sm">
          <Link href="/" className="hover:text-brand-blue">Home</Link>
          <ChevronRight aria-hidden="true" className="size-3.5" />
          <Link href="/services" className="hover:text-brand-blue">Services</Link>
          <ChevronRight aria-hidden="true" className="size-3.5" />
          <span aria-current="page" className="font-medium text-brand-black">{currentPage}</span>
        </nav>
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-off-white px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-grey">
              <IconMarker icon={icon} /> {eyebrow}
            </p>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-brand-black sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-brand-grey sm:text-lg sm:leading-8">{description}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button href="/#contact">Get a Quote <ArrowRight aria-hidden="true" className="size-4" /></Button>
              <Button href={secondaryHref} variant="outline">{secondaryLabel}</Button>
            </div>
          </div>
          <ServiceVisualPanel icon={icon} visual={visual} title={currentPage} />
        </div>
      </Container>
    </section>
  );
}

function IconMarker({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon aria-hidden="true" className="size-4 text-brand-blue" />;
}
