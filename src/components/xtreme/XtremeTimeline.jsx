import { Check, Loader2, Circle, X, ChevronRight } from "lucide-react";

const STAGES = [
  { key: "plan", label: "Plan", desc: "Brief, architecture, acceptance tests" },
  { key: "research", label: "Research", desc: "Benchmarks, sources, licenses, models" },
  { key: "build", label: "Build", desc: "Files, schemas, prompts, MCP tools" },
  { key: "validate", label: "Validate", desc: "Build, security, a11y, responsive" },
  { key: "deploy", label: "Deploy", desc: "AWS plan, apply, health check" },
];

function iconFor(state) {
  if (state === "done") return <Check className="h-3.5 w-3.5 text-[#4ADE80]" />;
  if (state === "active") return <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFEA00]" />;
  if (state === "failed") return <X className="h-3.5 w-3.5 text-[#F87171]" />;
  return <Circle className="h-3.5 w-3.5 text-[#3a3a3a]" />;
}

export default function XtremeTimeline({ runs, activeStage }) {
  const stateFor = (key) => {
    const run = runs.find((r) => r.stage === key);
    if (run?.status === "failed") return "failed";
    if (run?.status === "complete") return "done";
    if (activeStage === key) return "active";
    return "pending";
  };

  return (
    <div className="space-y-1">
      {STAGES.map((s) => {
        const state = stateFor(s.key);
        const run = runs.find((r) => r.stage === s.key);
        return (
          <div
            key={s.key}
            className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
              state === "active" ? "border-[#FFEA00]/40 bg-[#FFEA00]/5" : "border-[#1e1e1e] bg-[#101010]"
            }`}
          >
            <div className="mt-0.5">{iconFor(state)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-semibold text-[#e8e8e8]">{s.label}</span>
                {run?.summary && <ChevronRight className="h-3 w-3 text-[#4a4a4a]" />}
                {run?.summary && (
                  <span className="truncate text-[10px] text-[#6b6b6b]">{run.summary}</span>
                )}
              </div>
              <div className="text-[10px] text-[#5c5c5c]">{s.desc}</div>
            </div>
            {run?.duration && <span className="text-[9px] text-[#4a4a4a]">{run.duration}</span>}
          </div>
        );
      })}
    </div>
  );
}