import { ArrowDownRight, Code2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/common/button";
import { Container } from "@/components/common/container";

function HeroArtwork() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[1.05/1] w-full max-w-[600px] overflow-hidden rounded-[2rem] border border-brand-border bg-brand-dark-surface p-5 shadow-xl shadow-brand-black/10 sm:p-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="absolute -right-20 -top-20 size-72 rounded-full bg-brand-blue/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 size-72 rounded-full bg-brand-blue/10 blur-3xl" />
      <div className="absolute inset-7 rounded-[1.5rem] border border-white/10 sm:inset-10" />
      <div className="absolute left-1/2 top-1/2 size-[58%] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2rem] border border-white/15" />
      <div className="absolute left-1/2 top-1/2 grid size-[38%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[1.5rem] bg-brand-blue shadow-lg shadow-brand-blue/30">
        <ShieldCheck className="size-12 text-white sm:size-16" strokeWidth={1.5} />
      </div>
      <div className="absolute left-1/2 top-1/2 h-px w-[78%] -translate-x-1/2 -translate-y-1/2 rotate-[-34deg] bg-white/20" />
      <div className="absolute left-1/2 top-1/2 h-px w-[78%] -translate-x-1/2 -translate-y-1/2 rotate-[34deg] bg-white/20" />
      <div className="absolute left-5 top-5 flex items-center gap-2 rounded-xl border border-white/10 bg-brand-dark-surface/90 px-3 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur sm:left-8 sm:top-8 sm:px-4 sm:py-3">
        <Code2 className="size-4 text-brand-blue" /> Product engineering
      </div>
      <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-xl border border-white/10 bg-brand-dark-surface/90 px-3 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur sm:bottom-8 sm:right-8 sm:px-4 sm:py-3">
        <ShieldCheck className="size-4 text-brand-blue" /> Security by design
      </div>
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55 sm:bottom-9">
        <span>Build</span><span className="size-1 rounded-full bg-brand-blue" /><span>Protect</span><span className="size-1 rounded-full bg-brand-blue" /><span>Grow</span>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section id="top" aria-labelledby="hero-heading" className="scroll-mt-20 bg-white">
      <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-24">
        <div className="max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-off-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-grey sm:text-xs sm:tracking-[0.16em]">
            <span className="size-1.5 rounded-full bg-brand-blue" /> Software Development <span aria-hidden="true">·</span> IT Solutions <span aria-hidden="true">·</span> Cybersecurity
          </p>
          <h1 id="hero-heading" className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-brand-black sm:text-5xl lg:text-[3.65rem] xl:text-6xl">
            Building Digital Experiences. <span className="text-brand-blue">Securing Digital Futures.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-brand-grey sm:text-lg sm:leading-8">
            Terviq Technologies helps businesses transform ideas into powerful digital products through modern software development, innovative IT solutions and cybersecurity expertise.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="#contact" size="lg">Start Your Project <ArrowDownRight aria-hidden="true" className="size-4" /></Button>
            <Button href="#services" size="lg" variant="outline">Explore Our Services</Button>
          </div>
          <p className="mt-6 text-sm font-medium text-brand-black">Innovating Technology. Securing Tomorrow.</p>
        </div>
        <HeroArtwork />
      </Container>
    </section>
  );
}
