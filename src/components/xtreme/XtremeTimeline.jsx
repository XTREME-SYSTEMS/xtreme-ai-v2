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

function cardClass(state) {
  if (state === "active") return "border-[#FFEA00]/40 bg-[#FFEA00]/5";
  if (state === "done") return "border-[#4ADE80]/25 bg-[#101010]";
  if (state === "failed") return "border-[#F87171]/30 bg-[#101010]";
  return "border-[#1e1e1e] bg-[#101010]";
}

function connectorClass(state) {
  if (state === "done") return "bg-[#4ADE80]/40";
  if (state === "failed") return "bg-[#F87171]/40";
  if (state === "active") return "bg-[#FFEA00]/40";
  return "bg-[#242424]";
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
    <div className="-mx-1 overflow-x-auto pb-1">
      <div className="flex min-w-[720px] items-start px-1">
        {STAGES.map((s, i) => {
          const state = stateFor(s.key);
          const run = runs.find((r) => r.stage === s.key);
          return (
            <div key={s.key} className="flex min-w-0 flex-1 items-start">
              {i > 0 && (
                <div className={`mt-[17px] h-px w-3 shrink-0 ${connectorClass(state)}`} />
              )}
              <div
                className={`min-w-0 flex-1 rounded-lg border px-2.5 py-2 transition-colors ${cardClass(state)}`}
              >
                <div className="flex items-center gap-1.5">
                  <div className="shrink-0">{iconFor(state)}</div>
                  <span className="truncate text-[12px] font-semibold text-[#e8e8e8]">{s.label}</span>
                  {run?.duration && (
                    <span className="ml-auto shrink-0 text-[9px] text-[#4a4a4a]">{run.duration}</span>
                  )}
                </div>
                <div className="mt-1 text-[10px] leading-snug text-[#5c5c5c]">{s.desc}</div>
                {run?.summary && (
                  <div className="mt-1 flex items-center gap-0.5">
                    <ChevronRight className="h-3 w-3 shrink-0 text-[#4a4a4a]" />
                    <span className="truncate text-[10px] text-[#6b6b6b]">{run.summary}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}