import { Check, Loader2, Circle, X } from "lucide-react";

const STEPS = [
  { key: "maximize", label: "Maximize", desc: "Expand the goal into an architect brief" },
  { key: "research", label: "Research", desc: "Top 3 benchmarks, industry, GitHub, free LLMs" },
  { key: "documents", label: "Documents", desc: "Write the full document set" },
];

const ORDER = ["maximize", "research", "documents", "done"];

export default function StageProgress({ stage }) {
  const current = ORDER.indexOf(stage === "error" ? "documents" : stage);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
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
            <div key={s.key} className="flex items-start gap-2.5 rounded-lg border border-border bg-background p-3">
              <div className="mt-0.5">
                {state === "done" && <Check className="h-4 w-4 text-primary" />}
                {state === "active" && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                {state === "error" && <X className="h-4 w-4 text-destructive" />}
                {state === "pending" && <Circle className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div className="min-w-0">
                <div className={`text-xs font-semibold ${state === "pending" ? "text-muted-foreground" : "text-foreground"}`}>
                  {s.label}
                </div>
                <div className="text-[11px] leading-snug text-muted-foreground">{s.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}