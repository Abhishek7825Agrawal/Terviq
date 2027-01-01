import type { LucideIcon } from "lucide-react";

export function AdminStatCard({ label, value, icon: Icon, tone = "blue" }: { label: string; value: number; icon: LucideIcon; tone?: "blue" | "neutral" | "success" | "error" }) {
  const iconTone = {
    blue: "bg-brand-blue/10 text-brand-blue",
    neutral: "bg-brand-off-white text-brand-grey",
    success: "bg-state-success-bg text-state-success",
    error: "bg-state-error/5 text-state-error",
  }[tone];

  return (
    <article className="rounded-xl border border-brand-border bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-medium leading-5 text-brand-grey">{label}</h2>
          <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight text-brand-black sm:text-3xl">{value.toLocaleString("en-IN")}</p>
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${iconTone}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
    </article>
  );
}
