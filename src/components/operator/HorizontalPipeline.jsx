import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

// One horizontal rail: a thin bar and a label per stage. No boxes, no colour
// noise — black where the build has got to, faint grey ahead of it.
export default function HorizontalPipeline({ steps = [], currentKey, complete }) {
  const currentIndex = complete ? steps.length : steps.findIndex((s) => s.key === currentKey);

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-max items-start gap-4">
        {steps.map((step, i) => {
          const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "pending";
          return (
            <Link key={step.key} to={step.to || "/auto-builder"} className="group w-[124px] shrink-0">
              <span
                className={cn(
                  "block h-[3px] w-full rounded-full transition-colors",
                  state === "pending" ? "bg-black/10 group-hover:bg-black/25" : "bg-black"
                )}
              />
              <span
                className={cn(
                  "mt-2 block text-[11.5px] leading-tight transition-colors group-hover:text-black",
                  state === "current" && "font-bold text-black",
                  state === "done" && "font-medium text-black/55",
                  state === "pending" && "font-medium text-black/30"
                )}
              >
                {step.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}