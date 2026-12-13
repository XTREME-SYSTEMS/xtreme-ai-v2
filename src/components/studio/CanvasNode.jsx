import { useState } from "react";
import {
  CheckCircle2, LayoutTemplate, Palette, Type, Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NODE_TYPE_META } from "@/lib/canvasStudio";

const ICONS = {
  step: CheckCircle2,
  section: LayoutTemplate,
  brand: Palette,
  content: Type,
  asset: ImageIcon,
};

// One node on the canvas. Dragging starts on the card body; the title can be
// renamed in place with a double-click. Every change is committed through the
// studio's mutation path, never written locally.
export default function CanvasNode({ node, selected, onSelect, onDragStart, onRename }) {
  const meta = NODE_TYPE_META[node.type] || NODE_TYPE_META.section;
  const Icon = ICONS[node.type] || LayoutTemplate;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.title || "");

  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== node.title) onRename(next);
    else setDraft(node.title || "");
  };

  const status = node.data?.status;

  return (
    <div
      style={{ left: node.x || 0, top: node.y || 0 }}
      role="button"
      tabIndex={0}
      aria-label={`${meta.label}: ${node.title}`}
      onFocus={() => onSelect(node.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(node.id);
        }
      }}
      onPointerDown={(e) => onDragStart(e, node)}
      className={cn(
        "absolute w-[212px] cursor-grab touch-none select-none rounded-xl border bg-zinc-950/95 p-3 shadow-lg shadow-black/60 backdrop-blur transition-colors active:cursor-grabbing",
        selected
          ? "border-amber-400 shadow-[0_0_0_1px_rgba(255,234,0,0.35),0_0_26px_-8px_rgba(255,234,0,0.6)]"
          : "border-white/15 hover:border-white/30"
      )}
    >
      <div className="flex items-start gap-2">
        <div className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border", meta.chip)}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
                if (e.key === "Escape") { setDraft(node.title || ""); setEditing(false); }
              }}
              className="w-full rounded border border-amber-400/60 bg-black px-1.5 py-0.5 text-[13px] font-semibold text-white outline-none"
            />
          ) : (
            <div
              onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); }}
              title="Double-click to rename"
              className="truncate text-[13px] font-semibold leading-tight text-white"
            >
              {node.title}
            </div>
          )}
          <div className="mt-0.5 truncate text-[10px] text-white/45">
            {node.subtitle || meta.label}
          </div>
        </div>
      </div>

      {node.type === "section" && node.data?.headline && (
        <p className="mt-2 max-h-8 overflow-hidden text-[10px] leading-snug text-white/40">
          {node.data.headline}
        </p>
      )}

      {node.type === "brand" && node.data?.primary && (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-white/20" style={{ background: node.data.primary }} />
          <span className="h-3 w-3 rounded-full border border-white/20" style={{ background: node.data.accent || "#000" }} />
          <span className="truncate text-[10px] text-white/40">{node.data.name}</span>
        </div>
      )}

      {status && (
        <div className="mt-2 flex items-center gap-1.5">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              status === "done" ? "bg-emerald-400" : status === "active" ? "bg-amber-400 animate-pulse" : "bg-white/25"
            )}
          />
          <span className="text-[10px] uppercase tracking-wider text-white/40">{status}</span>
        </div>
      )}
    </div>
  );
}