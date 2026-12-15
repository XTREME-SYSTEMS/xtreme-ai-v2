import { Hand, Sparkles, Zap, Rocket, RotateCcw, Pause, Play } from "lucide-react";

const MODES = [
  { key: "manual", label: "Manual", icon: Hand, hint: "You direct every change" },
  { key: "hybrid", label: "Hybrid", icon: Sparkles, hint: "AI drafts, you approve" },
  { key: "autonomous", label: "Autonomous", icon: Zap, hint: "Runs within your policy" },
];

export default function XtremeTopbar({ project, mode, onMode, onDeploy, onRollback, onPause, busy }) {
  return (
    <div className="border-b border-[#1e1e1e] bg-[#0a0a0a]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[15px] font-semibold text-[#f5f5f5]">{project.name}</h1>
            <span className="rounded border border-[#2a2a2a] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#9a9a9a]">
              {project.status}
            </span>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-[#6b6b6b]">
            Stage: {project.stage} · Target: {project.target} · {project.region}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onRollback}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] px-2.5 py-1.5 text-[11px] font-medium text-[#c9c9c9] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00] disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" /> Rollback
          </button>
          <button
            onClick={onPause}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] px-2.5 py-1.5 text-[11px] font-medium text-[#c9c9c9] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00]"
          >
            {project.status === "paused" ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {project.status === "paused" ? "Resume" : "Stop"}
          </button>
          <button
            onClick={onDeploy}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#FFEA00] px-3 py-1.5 text-[11px] font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Rocket className="h-3 w-3" /> Deploy
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 border-t border-[#161616] px-4 py-2">
        {MODES.map((m) => {
          const active = mode === m.key;
          return (
            <button
              key={m.key}
              onClick={() => onMode(m.key)}
              title={m.hint}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? "bg-[#FFEA00] text-black"
                  : "text-[#9a9a9a] hover:bg-[#161616] hover:text-[#e8e8e8]"
              }`}
            >
              <m.icon className="h-3 w-3" /> {m.label}
            </button>
          );
        })}
        <span className="ml-auto self-center text-[10px] text-[#6b6b6b]">
          {MODES.find((m) => m.key === mode)?.hint}
        </span>
      </div>
    </div>
  );
}