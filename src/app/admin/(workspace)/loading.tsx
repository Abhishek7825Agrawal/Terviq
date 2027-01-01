export default function AdminWorkspaceLoading() {
  return (
    <div aria-label="Loading admin workspace" aria-busy="true" className="animate-pulse space-y-6">
      <div>
        <div className="h-3 w-28 rounded bg-brand-border" />
        <div className="mt-3 h-8 w-52 rounded bg-brand-border" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-brand-border" />
      </div>
      <div className="h-20 rounded-2xl border border-brand-border bg-white" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-28 rounded-xl border border-brand-border bg-white" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="h-72 rounded-2xl border border-brand-border bg-white" />
        <div className="h-72 rounded-2xl border border-brand-border bg-white" />
      </div>
    </div>
  );
}
