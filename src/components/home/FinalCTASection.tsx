import { ArrowRight } from "lucide-react";
import { Button } from "@/components/common/button";
import { Section } from "@/components/layout/section";

export function FinalCTASection() {
  return (
    <Section aria-labelledby="final-cta-heading" tone="dark" className="py-14 sm:py-20 lg:py-24">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-brand-black px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
        <div aria-hidden="true" className="absolute -right-16 -top-24 size-72 rounded-full border border-brand-blue/20" />
        <div aria-hidden="true" className="absolute -right-4 -top-12 size-48 rounded-full border border-brand-blue/20" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Let’s talk about what’s next</p>
          <h2 id="final-cta-heading" className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">Have An Idea? Let&apos;s Build It Together.</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/65">
            Whether you need a modern digital product or want to strengthen your digital security, let&apos;s discuss how Terviq Technologies can help.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button href="#contact">Start Your Project <ArrowRight aria-hidden="true" className="size-4" /></Button>
            <Button href="#contact" variant="outline">Contact Us</Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
