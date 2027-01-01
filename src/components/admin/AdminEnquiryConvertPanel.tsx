"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Building2 } from "lucide-react";
import type { EnquiryStatus } from "@/lib/admin/enquiry-status";

type LinkedClient = {
  id: string;
  clientNumber: string;
  name: string;
};

export function AdminEnquiryConvertPanel({
  enquiryNumber,
  status,
  initialLinkedClient,
}: {
  enquiryNumber: string;
  status: EnquiryStatus;
  initialLinkedClient: LinkedClient | null;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [linkedClient, setLinkedClient] = useState<LinkedClient | null>(initialLinkedClient);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (linkedClient) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-state-success-border bg-state-success-bg px-4 py-3 text-sm text-state-success">
          <p className="font-semibold">Converted to client</p>
          <p className="mt-1 text-xs">
            {linkedClient.clientNumber} · {linkedClient.name}
          </p>
        </div>
        {message && (
          <p role="status" className="text-sm font-medium text-state-success">
            {message}
          </p>
        )}
        <Link
          href={`/admin/clients/${encodeURIComponent(linkedClient.id)}`}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-border bg-white px-4 text-sm font-semibold text-brand-black transition-colors hover:border-brand-blue hover:text-brand-blue"
        >
          View client profile <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  if (status === "REJECTED") {
    return null;
  }

  async function handleConvert() {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/admin/enquiries/${encodeURIComponent(enquiryNumber)}/convert`, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: {
        ok?: boolean;
        error?: string;
        client?: LinkedClient;
        fieldErrors?: Record<string, string>;
      } = await response.json();

      if (response.status === 409 && result.client) {
        setLinkedClient(result.client);
        setConfirming(false);
        setMessage("This enquiry was already converted to a client.");
        router.refresh();
        return;
      }

      if (!response.ok || !result.ok || !result.client) {
        const detail = result.fieldErrors ? Object.values(result.fieldErrors).join(" ") : "";
        setError(detail ? `${result.error ?? "Conversion failed."} ${detail}` : (result.error ?? "Unable to convert this enquiry."));
        setConfirming(false);
        return;
      }

      setLinkedClient(result.client);
      setConfirming(false);
      setMessage("Client created and enquiry marked as Converted.");
      router.refresh();
    } catch {
      setError("Unable to convert this enquiry. Please try again.");
      setConfirming(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      {!confirming ? (
        <button
          type="button"
          onClick={() => {
            setConfirming(true);
            setError("");
          }}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-brand-blue"
        >
          <Building2 aria-hidden="true" className="size-4" /> Convert to Client
        </button>
      ) : (
        <div className="space-y-3 rounded-xl border border-brand-border bg-brand-off-white p-3.5" role="region" aria-label="Confirm enquiry conversion">
          <p className="text-sm font-medium text-brand-black">
            Create a client record from this enquiry and mark its status as Converted?
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={handleConvert}
              className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-brand-blue px-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Converting…" : "Confirm conversion"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirming(false)}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-brand-border bg-white px-3.5 text-sm font-semibold text-brand-black hover:bg-brand-off-white disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-state-error">
          {error}
        </p>
      )}
    </div>
  );
}
