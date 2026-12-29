import { ArrowRight } from "lucide-react";
import { Button } from "@/components/common/button";
import { Section } from "@/components/layout/section";

export function ServiceCTA({ title = "Discuss your project with Terviq.", description = "Share what you are working toward and the team can discuss an appropriate scope and next step." }: { title?: string; description?: string }) {
  return (
    <Section tone="dark">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-brand-black px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
        <div aria-hidden="true" className="absolute -right-12 -top-20 size-56 rounded-full border border-brand-blue/20" />
        <div aria-hidden="true" className="absolute -right-2 -top-10 size-36 rounded-full border border-brand-blue/20" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Start a conversation</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h2>
          <p className="mt-4 text-base leading-7 text-white/65">{description}</p>
          <Button href="/#contact" className="mt-7">Get a Quote <ArrowRight aria-hidden="true" className="size-4" /></Button>
        </div>
      </div>
    </Section>
  );
}
