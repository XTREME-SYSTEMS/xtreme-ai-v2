import { Check, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "maximize", label: "Maximize", desc: "Expand the goal into an architect brief" },
  { key: "research", label: "Research", desc: "Top 3 benchmarks, industry, GitHub, free LLMs" },
  { key: "documents", label: "Documents", desc: "Write the full document set" },
];

const ORDER = ["maximize", "research", "documents", "done"];

export default function StageProgress({ stage }) {
  const current = ORDER.indexOf(stage === "error" ? "documents" : stage);

  return (
    <div className="rounded-xl border border-black/10 bg-white p-3">
      <div className="grid gap-2 sm:grid-cols-3">
        {STEPS.map((s, i) => {
          const state =
            stage === "error" && i === current
              ? "error"
              : i < current || stage === "done"
              ? "done"
              : i === current
              ? "active"
              : "pending";
          return (
            <div
              key={s.key}
              className={cn(
                "flex items-start gap-2.5 rounded-lg border p-3",
                state === "active" && "border-black/15 bg-amber-400/15",
                state === "error" && "border-red-500/30 bg-red-50",
                (state === "done" || state === "pending") && "border-black/10 bg-white"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold",
                  state === "done" && "xa-gold border-black",
                  state === "active" && "border-black bg-white",
                  state === "pending" && "border-black/15 bg-black/[0.03] text-black/35",
                  state === "error" && "border-red-500 bg-white"
                )}
              >
                {state === "done" && <Check className="h-3 w-3 text-black" />}
                {state === "active" && <Loader2 className="h-3 w-3 animate-spin text-black" />}
                {state === "pending" && i + 1}
                {state === "error" && <X className="h-3 w-3 text-red-600" />}
              </span>
              <div className="min-w-0">
                <div className={cn("text-xs font-semibold", state === "pending" ? "text-black/40" : "text-black")}>
                  {s.label}
                </div>
                <div className="text-[11px] leading-snug text-black/45">{s.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}