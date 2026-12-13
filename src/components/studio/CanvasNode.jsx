import { useEffect, useState } from "react";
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

// Text on a node that becomes an input on double-click, so every block can be
// edited in place — no settings window needed.
function InlineText({ value, placeholder, onCommit, className, inputClassName, lines = 0 }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || "");

  useEffect(() => {
    if (!editing) setDraft(value || "");
  }, [value, editing]);

  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (next !== (value || "")) onCommit(next);
  };

  const stop = (e) => e.stopPropagation();

  if (editing) {
    if (lines > 0) {
      return (
        <textarea
          autoFocus
          rows={lines}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onPointerDown={stop}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
              setDraft(value || "");
              setEditing(false);
            }
          }}
          className={cn("w-full resize-none rounded bg-black px-1.5 py-1 outline-none", inputClassName)}
        />
      );
    }
    return (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onPointerDown={stop}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(value || "");
            setEditing(false);
          }
        }}
        className={cn("w-full rounded bg-black px-1.5 py-0.5 outline-none", inputClassName)}
      />
    );
  }

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      title="Double-click to edit"
      className={cn("cursor-text", className)}
    >
      {value || <span className="text-white/25">{placeholder}</span>}
    </div>
  );
}

// One node on the canvas. Dragging starts on the card body; the title,
// subtitle and copy can all be edited in place with a double-click. Every
// change is committed through the studio's mutation path, never written
// locally.
export default function CanvasNode({ node, selected, onSelect, onDragStart, onPatch }) {
  const meta = NODE_TYPE_META[node.type] || NODE_TYPE_META.section;
  const Icon = ICONS[node.type] || LayoutTemplate;
  const status = node.data?.status;
  const showsCopy = node.type === "section" || node.type === "content";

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
          <InlineText
            value={node.title}
            placeholder="Untitled node"
            onCommit={(title) => onPatch({ title })}
            className="truncate text-[13px] font-semibold leading-tight text-white"
            inputClassName="border border-amber-400/60 text-[13px] font-semibold text-white"
          />
          <InlineText
            value={node.subtitle}
            placeholder={meta.label}
            onCommit={(subtitle) => onPatch({ subtitle })}
            className="mt-0.5 truncate text-[10px] text-white/45"
            inputClassName="border border-white/25 text-[10px] text-white/80"
          />
        </div>
      </div>

      {showsCopy && (
        <div className="mt-2 space-y-1">
          <InlineText
            value={node.data?.headline}
            placeholder="Add a headline"
            onCommit={(headline) => onPatch({ data: { headline } })}
            className="max-h-8 overflow-hidden text-[10px] leading-snug text-white/55"
            inputClassName="border border-amber-400/50 text-[10px] text-white"
            lines={2}
          />
          <InlineText
            value={node.data?.body}
            placeholder="Add a description"
            onCommit={(body) => onPatch({ data: { body } })}
            className="max-h-8 overflow-hidden text-[10px] leading-snug text-white/35"
            inputClassName="border border-white/25 text-[10px] text-white/80"
            lines={2}
          />
        </div>
      )}

      {node.type === "brand" && node.data?.primary && (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-white/20" style={{ background: node.data.primary }} />
          <span className="h-3 w-3 rounded-full border border-white/20" style={{ background: node.data.accent || "#000" }} />
          <span className="truncate text-[10px] text-white/40">{node.data.name}</span>
        </div>
      )}

      {node.data?.contact_email && (
        <div className="mt-2 truncate rounded border border-emerald-400/25 bg-emerald-400/5 px-1.5 py-1 text-[9px] text-emerald-300">
          Personalized for {node.data.contact_name || node.data.contact_email}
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