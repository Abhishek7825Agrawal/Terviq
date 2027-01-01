export default function PortalWorkspaceLoading() {
  return (
    <div aria-label="Loading client portal" aria-busy="true" className="animate-pulse space-y-6">
      <div>
        <div className="h-3 w-28 rounded bg-brand-border" />
        <div className="mt-3 h-8 w-56 rounded bg-brand-border" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-brand-border" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-28 rounded-xl border border-brand-border bg-white" />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-brand-border bg-white" />
    </div>
  );
}
