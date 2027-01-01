"use client";

export default function PortalWorkspaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert" className="mx-auto mt-10 max-w-xl rounded-2xl border border-state-error-border/40 bg-white p-6 text-center shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-state-error">Client portal</p>
      <h1 className="mt-3 text-xl font-bold text-brand-black">This information could not be loaded</h1>
      <p className="mt-2 text-sm leading-6 text-brand-grey">Please retry. If the issue persists, contact your Terviq delivery team.</p>
      <button type="button" onClick={reset} className="mt-5 min-h-11 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-hover">
        Try again
      </button>
    </section>
  );
}
