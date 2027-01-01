import { ArrowDownRight, Code2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/common/button";
import { Container } from "@/components/common/container";
import { HeroLogo3D } from "@/components/home/HeroLogo3D";

const HERO_PARTICLES = [
  { left: "18%", top: "28%", size: "size-1.5", delay: "0s", duration: "6.5s" },
  { left: "80%", top: "24%", size: "size-1", delay: "1.2s", duration: "7.2s" },
  { left: "24%", top: "68%", size: "size-1", delay: "2.1s", duration: "5.8s" },
  { left: "76%", top: "64%", size: "size-1.5", delay: "0.7s", duration: "6.8s" },
  { left: "34%", top: "20%", size: "size-1", delay: "1.6s", duration: "7.5s" },
  { left: "66%", top: "21%", size: "size-1", delay: "2.8s", duration: "6.2s" },
  { left: "14%", top: "50%", size: "size-1", delay: "0.9s", duration: "7.0s" },
  { left: "86%", top: "48%", size: "size-1", delay: "1.9s", duration: "6.4s" },
] as const;

function HeroArtwork() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex min-h-[410px] w-full max-w-[600px] flex-col justify-between overflow-hidden rounded-[2rem] border border-brand-border bg-brand-dark-surface p-5 shadow-xl shadow-brand-black/10 sm:aspect-[1.05/1] sm:min-h-0 sm:p-8"
    >
      {/* Subtle dot grid & ambient navy depth */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="pointer-events-none absolute right-0 top-0 size-64 rounded-full bg-brand-blue/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 size-64 rounded-full bg-brand-blue/10 blur-3xl" />
      <div className="pointer-events-none absolute inset-4 rounded-[1.5rem] border border-white/10 sm:inset-6" />

      {/* Symmetrical flowing electric-blue light waves */}
      <svg
        viewBox="0 0 600 570"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-65 motion-reduce:animate-none"
        style={{ animation: "terviq-wave-drift 11s ease-in-out infinite" }}
      >
        <defs>
          <linearGradient id="terviq-wave-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1766D5" stopOpacity="0" />
            <stop offset="28%" stopColor="#1766D5" stopOpacity="0.32" />
            <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.4" />
            <stop offset="72%" stopColor="#1766D5" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#1766D5" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="terviq-wave-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
            <stop offset="50%" stopColor="#1766D5" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 285 C 120 225, 190 345, 300 285 C 410 225, 480 345, 600 285"
          fill="none"
          stroke="url(#terviq-wave-1)"
          strokeWidth="2"
        />
        <path
          d="M0 322 C 130 265, 200 375, 300 322 C 400 265, 470 375, 600 322"
          fill="none"
          stroke="url(#terviq-wave-2)"
          strokeWidth="1.5"
        />
        <path
          d="M0 248 C 130 195, 200 305, 300 248 C 400 195, 470 305, 600 248"
          fill="none"
          stroke="url(#terviq-wave-2)"
          strokeWidth="1.25"
        />
      </svg>

      {/* Subtle animated blue particles */}
      {HERO_PARTICLES.map((particle, idx) => (
        <span
          key={idx}
          className={`pointer-events-none absolute rounded-full bg-sky-400/80 shadow-[0_0_8px_rgba(56,189,248,0.65)] motion-reduce:animate-none ${particle.size}`}
          style={{
            left: particle.left,
            top: particle.top,
            animation: `terviq-particle-float ${particle.duration} ease-in-out ${particle.delay} infinite`,
          }}
        />
      ))}

      {/* Top row: Product engineering badge */}
      <div className="relative z-20 flex items-center justify-start">
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-brand-dark-surface/90 px-3 py-2 text-xs font-medium text-white shadow-lg backdrop-blur sm:px-4 sm:py-2.5">
          <Code2 className="size-4 text-brand-blue" /> Product engineering
        </div>
      </div>

      {/* Center stage: radial glow, holographic platform, and 3D Terviq logo */}
      <div className="relative z-10 flex flex-1 items-center justify-center py-2">
        {/* Subtle radial lighting behind the 3D logo */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(23,102,213,0.28)_0%,rgba(23,102,213,0.08)_46%,transparent_72%)] sm:size-72" />

        {/* Holographic circular platform beneath the 3D logo */}
        <div className="pointer-events-none absolute bottom-1 left-1/2 w-[62%] max-w-[280px] -translate-x-1/2 aspect-[3.6/1] sm:bottom-2">
          <div className="absolute inset-0 rounded-full bg-brand-blue/20 blur-xl" />
          <div className="absolute inset-0 rounded-full border border-brand-blue/35 bg-[radial-gradient(ellipse_at_center,rgba(23,102,213,0.24)_0%,rgba(23,102,213,0.05)_58%,transparent_75%)] shadow-[0_0_24px_rgba(23,102,213,0.22)]" />
          <div className="absolute inset-[18%] rounded-full border border-sky-400/25" />
          <div className="absolute inset-[36%] rounded-full bg-brand-blue/25 blur-sm" />
        </div>

        {/* Central interactive 3D Terviq emblem */}
        <div className="relative z-10 aspect-square w-[220px] sm:w-[270px] lg:w-[290px]">
          <HeroLogo3D />
        </div>
      </div>

      {/* Bottom row: BUILD • PROTECT • GROW + Security by design badge */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
          <span>Build</span>
          <span className="size-1 rounded-full bg-brand-blue" />
          <span>Protect</span>
          <span className="size-1 rounded-full bg-brand-blue" />
          <span>Grow</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-brand-dark-surface/90 px-3 py-2 text-xs font-medium text-white shadow-lg backdrop-blur sm:px-4 sm:py-2.5">
          <ShieldCheck className="size-4 text-brand-blue" /> Security by design
        </div>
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
