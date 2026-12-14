import { Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

// One knowledge entry with its source and the approval gate.
export function KnowledgeEntryRow({ entry, onToggle }) {
  return (
    <div className="flex items-start gap-3 px-4 py-2.5 transition-colors hover:bg-black/[0.02]">
      <button
        type="button"
        onClick={() => onToggle(entry)}
        aria-label={entry.approved ? "Withdraw approval" : "Approve"}
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
          entry.approved ? "border-black bg-black" : "border-black/25 hover:border-black"
        )}
      >
        {entry.approved && <Check className="h-3 w-3 text-white" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-[12.5px] font-semibold text-black">{entry.title}</p>
          <span className="rounded border border-black/10 bg-black/[0.03] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black/45">
            {entry.category}
          </span>
          {typeof entry.confidence === "number" && (
            <span className="text-[9px] font-medium text-black/30">{Math.round(entry.confidence)}%</span>
          )}
        </div>
        {entry.content && <p className="mt-0.5 text-[11.5px] leading-relaxed text-black/50">{entry.content}</p>}
        {entry.source_url && (
          <a
            href={entry.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-[10px] text-black/35 hover:text-black"
          >
            <ExternalLink className="h-2.5 w-2.5" /> source
          </a>
        )}
      </div>
    </div>
  );
}