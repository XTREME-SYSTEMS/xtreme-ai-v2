import { Bot, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TONE = {
  amber: "bg-amber-400",
  blue: "bg-blue-500",
  emerald: "bg-emerald-500",
  orange: "bg-orange-500",
  red: "bg-red-500",
};

// Agent roster card — the fleet and what each one is running on.
export function AgentsPanel({ agents = [], certified = 0, total = 0 }) {
  return (
    <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
      <header className="flex flex-wrap items-center gap-2 border-b border-black/10 px-4 py-3">
        <Bot className="h-4 w-4 text-black/45" />
        <h2 className="text-sm font-semibold text-black">Agents</h2>
        <span className="rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[10px] font-bold text-black/55">
          {agents.length}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="rounded-md border border-emerald-500/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
            {certified}/{total} Certified
          </span>
          <span className="hidden items-center gap-1 rounded-md border border-black/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-black/60 sm:flex">
            <ArrowRight className="h-3 w-3" /> Roster
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 divide-y divide-black/[0.06] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
        {agents.map((a) => (
          <div
            key={a.id || a.name}
            className="flex items-center gap-2 border-black/[0.06] px-4 py-2.5 transition-colors hover:bg-black/[0.02] sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-black">{a.name}</p>
              <p className="truncate text-[9px] font-medium uppercase tracking-[0.08em] text-black/40">{a.queue}</p>
            </div>
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", TONE[a.tone] || TONE.amber)} />
          </div>
        ))}
      </div>

      <div className="border-t border-black/10 px-4 py-2.5">
        <a href="/roadmap" className="text-[11px] font-medium text-black/45 transition-colors hover:text-black">
          Full roster with triggers and handoffs →
        </a>
      </div>
    </section>
  );
}