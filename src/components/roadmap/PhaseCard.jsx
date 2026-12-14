import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS = {
  blocked: "border-black/15 bg-black/[0.03] text-black/45",
  ready: "border-blue-500/30 bg-blue-50 text-blue-700",
  in_progress: "border-amber-500/40 bg-amber-50 text-amber-800",
  done: "border-emerald-500/30 bg-emerald-50 text-emerald-700",
};

const NEXT = { blocked: "ready", ready: "in_progress", in_progress: "done", done: "blocked" };

export function PhaseCard({ phase, onAdvance }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-black/[0.03] text-[11px] font-bold text-black/70">
          {phase.number}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-black">{phase.name}</h3>
            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", STATUS[phase.status])}>
              {String(phase.status || "blocked").replace("_", " ")}
            </span>
            {phase.depends_on?.length > 0 && (
              <span className="text-[10px] font-medium text-black/35">after {phase.depends_on.join(", ")}</span>
            )}
          </div>
          {phase.objective && <p className="mt-1 text-xs leading-relaxed text-black/55">{phase.objective}</p>}

          {phase.workstreams?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {phase.workstreams.map((w) => (
                <span key={w} className="rounded-full border border-black/10 bg-black/[0.02] px-2 py-0.5 text-[10px] text-black/55">
                  {w}
                </span>
              ))}
            </div>
          )}

          {phase.exit_criteria?.length > 0 && (
            <ul className="mt-2 space-y-1">
              {phase.exit_criteria.map((c) => (
                <li key={c} className="flex items-start gap-1.5 text-[11px] text-black/45">
                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-black/25" />
                  {c}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => onAdvance(phase, NEXT[phase.status] || "ready")}
          className="shrink-0 rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-black transition-colors hover:border-black hover:bg-amber-400/20"
        >
          {phase.status === "done" ? "Reopen" : phase.status === "blocked" ? "Unblock" : "Advance"}
        </button>
      </div>
    </article>
  );
}