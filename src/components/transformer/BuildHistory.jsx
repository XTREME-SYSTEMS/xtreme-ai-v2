import { History } from "lucide-react";
import { cn } from "@/lib/utils";

const DOT = {
  complete: "bg-emerald-500",
  failed: "bg-red-500",
};

// Recent builds list — the dashboard's history rail.
export default function BuildHistory({ builds = [], activeId, onSelect }) {
  return (
    <div className="rounded-xl border border-black/10 bg-white">
      <div className="flex items-center gap-2 border-b border-black/10 px-4 py-3">
        <History className="h-3.5 w-3.5 text-black/40" />
        <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Recent builds</h2>
      </div>
      {builds.length === 0 ? (
        <p className="px-4 py-5 text-xs text-black/40">Nothing yet.</p>
      ) : (
        <div className="max-h-[420px] space-y-0.5 overflow-y-auto p-2">
          {builds.slice(0, 12).map((b) => {
            const isActive = b.id === activeId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelect(b)}
                className={cn(
                  "flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors",
                  isActive
                    ? "border-black/15 bg-amber-400/20"
                    : "border-transparent hover:bg-black/[0.04]"
                )}
              >
                <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", DOT[b.status] || "bg-amber-400")} />
                <span className="min-w-0">
                  <span className={cn("block truncate text-xs", isActive ? "font-semibold text-black" : "text-black/70")}>
                    {b.title || b.goal}
                  </span>
                  <span className="mt-0.5 block text-[10px] capitalize text-black/35">
                    {b.status}
                    {b.created_date ? ` · ${new Date(b.created_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : ""}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}