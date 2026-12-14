import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// The full ordered pipeline for one build: every stage end to end, with
// completed stages filled, the live stage in gold, and the rest pending.
export function StageRail({ steps = [], currentKey }) {
  const currentIndex = steps.findIndex((s) => s.key === currentKey);

  return (
    <div className="flex flex-wrap items-center gap-y-1.5">
      {steps.map((step, i) => {
        const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "pending";
        return (
          <span key={step.key} className="flex items-center">
            <span
              className={cn(
                "whitespace-nowrap rounded-full border px-2 py-[3px] text-[9.5px] font-semibold uppercase tracking-[0.05em]",
                state === "done" && "border-black bg-black text-white",
                state === "current" && "xa-gold border-black text-black",
                state === "pending" && "border-black/10 text-black/35"
              )}
            >
              {i + 1} {step.label}
            </span>
            {i < steps.length - 1 && <ChevronRight className="mx-0.5 h-2.5 w-2.5 shrink-0 text-black/20" />}
          </span>
        );
      })}
    </div>
  );
}