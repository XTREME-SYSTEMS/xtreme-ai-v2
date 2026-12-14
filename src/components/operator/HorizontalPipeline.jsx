import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// The one horizontal pipeline: onboarding on the left, signed contract on the
// right. Every stage is a card; the live stage is gold, finished ones solid
// black, the rest waiting. Click a stage to open it.
export default function HorizontalPipeline({ steps = [], currentKey, complete }) {
  const currentIndex = complete ? steps.length : steps.findIndex((s) => s.key === currentKey);

  return (
    <div className="flex snap-x gap-2 overflow-x-auto pb-2">
      {steps.map((step, i) => {
        const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "pending";
        return (
          <Link
            key={step.key}
            to={step.to || "/auto-builder"}
            className={cn(
              "group flex w-[168px] shrink-0 snap-start flex-col gap-2 rounded-xl border p-3 transition-colors",
              state === "done" && "border-black bg-black text-white hover:bg-black/90",
              state === "current" && "xa-gold border-black text-black",
              state === "pending" && "border-black/10 bg-white text-black hover:border-black/40"
            )}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                  state === "done" && "bg-white text-black",
                  state === "current" && "bg-black text-white",
                  state === "pending" && "bg-black/[0.06] text-black/40"
                )}
              >
                {state === "done" ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] opacity-55">{state}</span>
            </div>

            <p className="text-[13px] font-bold leading-tight">{step.label}</p>

            <span className="mt-auto flex items-center gap-1 text-[10px] font-semibold opacity-55">
              Open <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}