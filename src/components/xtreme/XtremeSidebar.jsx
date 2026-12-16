import { Link } from "react-router-dom";
import { BookOpen, Globe, Plus, Circle } from "lucide-react";

const STATUS_DOT = {
  planning: "#FFEA00",
  building: "#4ADE80",
  validating: "#60A5FA",
  live: "#4ADE80",
  paused: "#8a8a8a",
  failed: "#F87171",
};

export default function XtremeSidebar({ projects, activeId, onSelect, onNew }) {
  return (
    <aside className="flex h-full flex-col border-r border-[#1e1e1e] bg-[#0d0d0d]">
      <div className="flex items-center gap-2 border-b border-[#1e1e1e] px-3 py-3">
        <img
          src="https://base44.app/api/apps/6a79444e821211169a147eee/files/mp/public/6a79444e821211169a147eee/a5b929571bbe01cae9a1b099cad08e75_xtreme-logo.jpg"
          alt="Xtreme Polishing Systems"
          className="h-9 w-9 shrink-0 rounded-md bg-white object-contain p-0.5"
        />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[11px] font-extrabold tracking-tight text-[#f5f5f5]">
            XTREME POLISHING
          </div>
          <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#FFEA00]">
            Builder
          </div>
        </div>
      </div>

      <button
        onClick={onNew}
        className="mx-3 mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#FFEA00] px-3 py-2 text-[12px] font-bold text-black transition-opacity hover:opacity-90"
      >
        <Plus className="h-3.5 w-3.5" /> New project
      </button>

      <div className="mt-4 px-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b6b6b]">Projects</span>
          <span className="text-[10px] text-[#6b6b6b]">{projects.length}</span>
        </div>
        <div className="space-y-0.5">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => onSelect(p.id)}
              className={`flex w-full items-start gap-2 rounded-md px-2 py-2 text-left transition-colors ${
                p.id === activeId ? "bg-[#1a1a1a]" : "hover:bg-[#141414]"
              }`}
            >
              <Circle
                className="mt-1 h-2 w-2 shrink-0"
                style={{ color: STATUS_DOT[p.status] || "#6b6b6b", fill: STATUS_DOT[p.status] || "#6b6b6b" }}
              />
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium text-[#e8e8e8]">{p.name}</div>
                <div className="truncate text-[10px] text-[#6b6b6b]">
                  {p.mode} · {p.stage}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto space-y-0.5 border-t border-[#1e1e1e] p-3">
        <Link
          to="/knowledge"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-[#9a9a9a] transition-colors hover:bg-[#141414] hover:text-[#e8e8e8]"
        >
          <BookOpen className="h-3.5 w-3.5" /> Knowledge
        </Link>
        <Link
          to="/?view=site"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-[#9a9a9a] transition-colors hover:bg-[#141414] hover:text-[#e8e8e8]"
        >
          <Globe className="h-3.5 w-3.5" /> Marketing site
        </Link>
      </div>
    </aside>
  );
}