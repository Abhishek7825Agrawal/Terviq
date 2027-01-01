export type MonthlyTrendPoint = {
  month: string;
  count: number;
};

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

export function AdminMonthlyTrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
        <p className="font-medium text-brand-black">No enquiry activity in this range</p>
        <p className="mt-1 text-sm text-brand-grey">Adjust the date filter to view monthly enquiry volume.</p>
      </div>
    );
  }

  const maxCount = Math.max(1, ...data.map((point) => point.count));

  return (
    <div className="space-y-4">
      <div
        className="flex h-44 items-end gap-2 overflow-x-auto rounded-xl border border-brand-border bg-brand-off-white/40 px-4 pb-3 pt-6 sm:gap-4"
        role="img"
        aria-label={`Monthly enquiry trend across ${data.length} ${data.length === 1 ? "month" : "months"}`}
      >
        {data.map((point) => {
          const heightPercent = Math.max(8, Math.round((point.count / maxCount) * 100));
          return (
            <div key={point.month} className="flex min-w-[44px] flex-1 flex-col items-center justify-end gap-2">
              <span className="text-xs font-semibold tabular-nums text-brand-black">{point.count}</span>
              <div className="flex h-24 w-full max-w-10 items-end justify-center">
                <div
                  className="w-full rounded-t-md bg-brand-blue transition-all"
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              <span className="whitespace-nowrap text-[11px] font-medium text-brand-grey">
                {formatMonthLabel(point.month)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
