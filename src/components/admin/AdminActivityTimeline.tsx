import { CalendarCheck2, CalendarClock, MessageSquareText, RefreshCw } from "lucide-react";
import { ENQUIRY_STATUS_LABELS, type EnquiryStatus } from "@/lib/admin/enquiry-status";

export type AdminActivityItem =
  | { id: string; kind: "status"; at: Date; actor: string; previousStatus: EnquiryStatus; newStatus: EnquiryStatus }
  | { id: string; kind: "note"; at: Date; actor: string; body: string }
  | { id: string; kind: "follow-up-scheduled"; at: Date; actor: string; scheduledFor: Date }
  | { id: string; kind: "follow-up-completed"; at: Date; actor: string; scheduledFor: Date };

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

function content(item: AdminActivityItem) {
  if (item.kind === "status") {
    return <p className="text-sm font-medium text-brand-black">Status changed from {ENQUIRY_STATUS_LABELS[item.previousStatus]} to {ENQUIRY_STATUS_LABELS[item.newStatus]}.</p>;
  }
  if (item.kind === "note") {
    return <><p className="text-sm font-medium text-brand-black">Private note added</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-brand-grey">{item.body}</p></>;
  }
  if (item.kind === "follow-up-scheduled") {
    return <p className="text-sm font-medium text-brand-black">Follow-up scheduled for {dateTime(item.scheduledFor)}.</p>;
  }
  return <p className="text-sm font-medium text-brand-black">Follow-up completed (scheduled for {dateTime(item.scheduledFor)}).</p>;
}

function Icon({ kind }: { kind: AdminActivityItem["kind"] }) {
  const iconClass = "relative mt-1 size-4 shrink-0 text-brand-blue";
  if (kind === "status") return <RefreshCw aria-hidden="true" className={iconClass} />;
  if (kind === "note") return <MessageSquareText aria-hidden="true" className={iconClass} />;
  if (kind === "follow-up-scheduled") return <CalendarClock aria-hidden="true" className={iconClass} />;
  return <CalendarCheck2 aria-hidden="true" className={`${iconClass} text-state-success`} />;
}

export function AdminActivityTimeline({ items }: { items: AdminActivityItem[] }) {
  const sortedItems = [...items].sort((a, b) => a.at.getTime() - b.at.getTime());
  return (
    <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="activity-timeline-heading">
      <h2 id="activity-timeline-heading" className="text-lg font-semibold text-brand-black">Activity timeline</h2>
      {sortedItems.length ? (
        <ol className="mt-5 space-y-0">
          {sortedItems.map((item, index) => (
            <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
              {index < sortedItems.length - 1 && <span aria-hidden="true" className="absolute left-[7px] top-5 h-full w-px bg-brand-border" />}
              <Icon kind={item.kind} />
              <div className="min-w-0 flex-1">{content(item)}<p className="mt-1 text-xs leading-5 text-brand-grey">{dateTime(item.at)} · {item.actor}</p></div>
            </li>
          ))}
        </ol>
      ) : <p className="mt-3 text-sm leading-6 text-brand-grey">No activity has been recorded yet.</p>}
    </section>
  );
}
