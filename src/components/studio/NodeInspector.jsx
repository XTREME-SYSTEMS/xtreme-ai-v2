import { useEffect, useState } from "react";
import { X, Trash2, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { NODE_TYPE_META } from "@/lib/canvasStudio";

function Field({ label, value, onCommit, placeholder, textarea, type = "text" }) {
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);

  const commit = () => {
    if ((value ?? "") !== draft) onCommit(draft);
  };

  const shared =
    "w-full rounded-md border border-white/15 bg-black px-2 py-1.5 text-xs text-white placeholder-white/25 outline-none transition-colors focus:border-amber-400/60";

  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/40">
        {label}
      </span>
      {textarea ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          placeholder={placeholder}
          rows={3}
          className={cn(shared, "resize-none")}
        />
      ) : (
        <input
          type={type}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
          placeholder={placeholder}
          className={shared}
        />
      )}
    </label>
  );
}

// The record behind a node: every field here is stored on the CanvasStudio
// record, so a connected AI client sees the same values.
export default function NodeInspector({ node, onUpdate, onDelete, onClose, onOpenRecord }) {
  if (!node) return null;
  const meta = NODE_TYPE_META[node.type] || NODE_TYPE_META.section;
  const data = node.data || {};

  const setData = (patch) => onUpdate({ data: patch });

  return (
    <div className="absolute bottom-2 right-2 top-2 z-20 flex w-[288px] max-w-[calc(100%-1rem)] flex-col overflow-hidden rounded-xl border border-white/15 bg-zinc-950/98 shadow-2xl shadow-black/60 backdrop-blur">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <span className={cn("rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider", meta.chip)}>
          {meta.label}
        </span>
        <span className="ml-auto truncate text-[10px] font-mono text-white/30">{node.id}</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close inspector"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        <Field label="Title" value={node.title} onCommit={(v) => onUpdate({ title: v })} />
        <Field label="Subtitle" value={node.subtitle} onCommit={(v) => onUpdate({ subtitle: v })} />

        {node.type === "section" && (
          <>
            <Field label="Headline" value={data.headline} textarea onCommit={(v) => setData({ headline: v })} />
            <Field label="Body" value={data.body} textarea onCommit={(v) => setData({ body: v })} />
            <Field label="Button" value={data.cta} onCommit={(v) => setData({ cta: v })} />
          </>
        )}

        {node.type === "brand" && (
          <>
            <Field label="Brand name" value={data.name} onCommit={(v) => setData({ name: v })} />
            <Field label="Tagline" value={data.tagline} onCommit={(v) => setData({ tagline: v })} />
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/40">Primary</span>
                <input
                  type="color"
                  value={data.primary || "#FFEA00"}
                  onChange={(e) => setData({ primary: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded-md border border-white/15 bg-black"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/40">Accent</span>
                <input
                  type="color"
                  value={data.accent || "#000000"}
                  onChange={(e) => setData({ accent: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded-md border border-white/15 bg-black"
                />
              </label>
            </div>
            <Field label="Voice" value={data.voice} onCommit={(v) => setData({ voice: v })} />
          </>
        )}

        {node.type === "content" && (
          <>
            <Field label="Headline" value={data.headline} onCommit={(v) => setData({ headline: v })} />
            <Field label="Body" value={data.body} textarea onCommit={(v) => setData({ body: v })} />
          </>
        )}

        {node.type === "step" && (
          <>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/40">Status</span>
              <select
                value={data.status || "pending"}
                onChange={(e) => setData({ status: e.target.value })}
                className="w-full rounded-md border border-white/15 bg-black px-2 py-1.5 text-xs text-white outline-none focus:border-amber-400/60"
              >
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="done">Done</option>
              </select>
            </label>
            <Field label="Notes" value={data.notes} textarea onCommit={(v) => setData({ notes: v })} />
          </>
        )}

        {node.type === "asset" && (
          <Field label="Notes" value={data.notes} textarea onCommit={(v) => setData({ notes: v })} />
        )}

        {data.record_entity && (
          <div className="rounded-lg border border-white/10 bg-white/5 p-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Linked record</div>
            <div className="mt-1 text-xs text-white/70">{data.record_entity}</div>
            {data.record_id && <div className="truncate font-mono text-[10px] text-white/35">{data.record_id}</div>}
            {onOpenRecord && (
              <button
                type="button"
                onClick={() => onOpenRecord(data)}
                className="mt-2 inline-flex items-center gap-1 rounded-md border border-amber-400/40 px-2 py-1 text-[10px] font-medium text-amber-300 hover:bg-amber-400/10"
              >
                <ExternalLink className="h-3 w-3" /> Open
              </button>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-white/10 p-2">
        <button
          type="button"
          onClick={() => onDelete(node.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-500/30 px-2 py-1.5 text-[11px] font-medium text-red-300 transition-colors hover:bg-red-500/10"
        >
          <Trash2 className="h-3.5 w-3.5" /> Remove node
        </button>
      </div>
    </div>
  );
}