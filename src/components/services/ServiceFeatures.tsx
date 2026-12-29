import { ArrowUpRight, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Section, SectionHeading } from "@/components/layout/section";

function FeatureList({ title, items, icon: Icon = Check, dark = false }: { title: string; items: string[]; icon?: LucideIcon; dark?: boolean }) {
  return (
    <div className={`rounded-2xl border p-6 sm:p-7 ${dark ? "border-brand-dark-surface bg-brand-dark-surface text-white" : "border-brand-border bg-white text-brand-black"}`}>
      <h3 className="text-lg font-semibold">{title}</h3>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className={`flex items-start gap-3 text-sm leading-6 ${dark ? "text-white/75" : "text-brand-grey"}`}>
            <Icon aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand-blue" /> {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ServiceFeatures({ problems, capabilities }: { problems: string[]; capabilities: string[] }) {
  return (
    <Section tone="white">
      <SectionHeading eyebrow="What this work can address" title="A focused scope, with practical outcomes." description="The exact scope and priorities are agreed before work begins." />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <FeatureList title="Problems addressed" items={problems} icon={ArrowUpRight} />
        <FeatureList title="Features and capabilities" items={capabilities} dark />
      </div>
    </Section>
  );
}

export function SecurityScope({ scope, objectives }: { scope: string[]; objectives: string[] }) {
  return (
    <Section tone="white">
      <SectionHeading eyebrow="Scope and objectives" title="Clear boundaries for useful findings." description="Each engagement is tailored to the systems and questions the client authorizes." />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <FeatureList title="Scope considerations" items={scope} />
        <FeatureList title="Objectives" items={objectives} dark />
      </div>
    </Section>
  );
}

export function SecurityAuthorizationNotice() {
  return (
    <aside aria-label="Security testing authorization requirements" className="border-y border-brand-blue/15 bg-brand-blue/5">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <p className="text-sm font-semibold text-brand-black">Security testing only begins after written client permission and an agreed scope.</p>
        <p className="max-w-3xl text-sm leading-6 text-brand-grey">Rules of engagement define permitted activity, exclusions, contacts and stop conditions. No scanning or exploitation is performed outside that authorization; assessments do not guarantee complete security.</p>
      </div>
    </aside>
  );
}
