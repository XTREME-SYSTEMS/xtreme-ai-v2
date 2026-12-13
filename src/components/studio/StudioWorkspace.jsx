import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle, LayoutTemplate, Loader2, MessageSquare, MonitorPlay, Plus, Redo2, RotateCcw,
  Sparkles, Layers, Undo2,
} from "lucide-react";
import useCanvasStudio from "@/hooks/useCanvasStudio";
import { previewModel } from "@/lib/canvasStudio";
import { cn } from "@/lib/utils";
import ChatPanel from "./ChatPanel";
import CanvasBoard from "./CanvasBoard";
import NodeInspector from "./NodeInspector";
import DevicePreview from "./DevicePreview";
import StudioSidePanel from "./StudioSidePanel";
import SyncToSheetsButton from "./SyncToSheetsButton";

// Chat agent + live canvas. `embedded` docks it beside the existing pipeline
// steps (tabbed); the standalone page shows chat and canvas side by side.
export default function StudioWorkspace({ canvasId, buildId, embedded = false }) {
  const studio = useCanvasStudio({ canvasId, buildId });
  const [selectedId, setSelectedId] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [device, setDevice] = useState("desktop");
  const [tab, setTab] = useState(embedded ? "chat" : "canvas");
  const [panel, setPanel] = useState(null);
  const navigate = useNavigate();

  const canvas = studio.canvas;
  const nodes = canvas?.nodes || [];
  const edges = canvas?.edges || [];
  const selected = nodes.find((n) => n.id === selectedId) || null;
  const model = useMemo(() => previewModel(nodes), [nodes]);

  useEffect(() => {
    if (canvas?.sandbox?.device) setDevice(canvas.sandbox.device);
  }, [canvas?.sandbox?.device]);

  const updateSelected = (patch) => {
    if (selected) studio.updateNode(selected.id, patch);
  };

  const removeSelected = async (id) => {
    setSelectedId(null);
    await studio.removeNode(id);
  };

  const openRecord = (data) => {
    if (data?.record_entity === "AutoBuild") navigate("/auto-builder");
  };

  // A dropped contact becomes a personalized marketing block; a dropped
  // template becomes its own section or step at the same spot.
  const handleDropItem = (item, x, y) => {
    if (item?.kind === "contact" && item.contact) {
      const c = item.contact;
      const first = (c.name || "").split(" ")[0] || "there";
      const company = c.company ? ` at ${c.company}` : "";
      studio.addNodeAt(
        {
          type: "section",
          title: `Personalized: ${c.name || c.email}`,
          subtitle: [c.company, c.email].filter(Boolean).join(" · "),
          data: {
            headline: `Hi ${first} — ready for your flooring upgrade${company}?`,
            body: `A proposal built for ${c.name || "you"}${company}: premium epoxy systems, scheduled around your timeline.`,
            cta: "Book your walkthrough",
            contact_name: c.name || "",
            contact_email: c.email || "",
            contact_company: c.company || "",
          },
        },
        x,
        y
      );
      setPanel(null);
      return;
    }
    if (item?.kind === "template" && item.template) {
      studio.addNodeAt(item.template, x, y);
      setPanel(null);
    }
  };

  if (studio.loading) {
    return (
      <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-black">
        <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
        <p className="text-xs text-white/45">Opening the studio…</p>
      </div>
    );
  }

  if (!canvas) {
    return (
      <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-red-500/25 bg-black px-6 text-center">
        <AlertCircle className="h-5 w-5 text-red-400" />
        <p className="text-sm font-medium text-white">The studio couldn't open</p>
        <p className="max-w-sm text-xs text-white/45">{studio.error || "No canvas available."}</p>
        <button
          type="button"
          onClick={studio.reload}
          className="rounded-lg border border-amber-400/50 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/10"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-black">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-zinc-950 px-3 py-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md border border-amber-400/40 bg-amber-400/10">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-white">{canvas.name || "Build canvas"}</div>
          <div className="text-[10px] text-white/35">
            {nodes.length} nodes · v{canvas.version || 1}
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={studio.undo}
            disabled={!studio.canUndo || studio.busy}
            title="Undo"
            aria-label="Undo"
            className="rounded-md border border-white/15 p-1 text-white/60 transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-30"
          >
            <Undo2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={studio.redo}
            disabled={!studio.canRedo || studio.busy}
            title="Redo"
            aria-label="Redo"
            className="rounded-md border border-white/15 p-1 text-white/60 transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-30"
          >
            <Redo2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPanel((p) => (p ? null : "contacts"));
              setTab("canvas");
            }}
            title="Contacts and blocks"
            className={cn(
              "flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition-colors",
              panel
                ? "border-amber-400 bg-amber-400 text-black"
                : "border-white/15 text-white/65 hover:border-amber-400/50 hover:text-amber-300"
            )}
          >
            <LayoutTemplate className="h-3 w-3" /> Library
          </button>
          <button
            type="button"
            onClick={() => studio.addNode("section")}
            disabled={studio.busy}
            className="flex items-center gap-1 rounded-md border border-white/15 px-2 py-1 text-[10px] font-medium text-white/65 transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-50"
          >
            <Plus className="h-3 w-3" /> Section
          </button>
          <SyncToSheetsButton canvasId={canvas.id} />
          <button
            type="button"
            onClick={() => {
              setPreviewOpen((v) => !v);
              setTab("canvas");
            }}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold text-black transition-opacity hover:opacity-90",
              previewOpen ? "bg-amber-300" : "bg-amber-400"
            )}
          >
            <MonitorPlay className="h-3 w-3" /> Preview
          </button>
          <button
            type="button"
            onClick={studio.resetSandbox}
            disabled={studio.busy}
            className="rounded-md border border-white/15 p-1 text-white/50 transition-colors hover:text-white disabled:opacity-50"
            aria-label="Reset sandbox"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Tabs — small screens and the embedded dock */}
      <div className={cn("flex items-center gap-1 border-b border-white/10 bg-zinc-950 p-1", !embedded && "lg:hidden")}>
        {[
          { key: "chat", label: "Chat", icon: MessageSquare },
          { key: "canvas", label: "Canvas", icon: Layers },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors",
                active ? "bg-amber-400/15 text-amber-300" : "text-white/45 hover:text-white/80"
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      <div className={cn("relative min-h-0 flex-1 flex-col", !embedded && "lg:grid lg:grid-cols-[340px_minmax(0,1fr)]")}>
        {/* Chat */}
        <div
          className={cn(
            "min-h-0 flex-1 flex-col border-white/10 lg:border-r",
            tab === "chat" ? "flex" : "hidden",
            !embedded && "lg:flex"
          )}
        >
          <ChatPanel
            chat={canvas.chat || []}
            busy={studio.busy}
            error={studio.error}
            onSend={studio.send}
            disabled={!canvas}
            embedded={embedded}
          />
        </div>

        {/* Canvas */}
        <div
          className={cn(
            "relative min-h-0 flex-1 flex-col",
            tab === "canvas" ? "flex" : "hidden",
            !embedded && "lg:flex"
          )}
        >
          {panel && <StudioSidePanel onClose={() => setPanel(null)} />}

          <CanvasBoard
            nodes={nodes}
            edges={edges}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={studio.moveNode}
            onPatch={studio.updateNode}
            onDropItem={handleDropItem}
            busy={studio.busy}
          />

          {selected && (
            <NodeInspector
              key={selected.id}
              node={selected}
              onUpdate={updateSelected}
              onDelete={removeSelected}
              onClose={() => setSelectedId(null)}
              onOpenRecord={openRecord}
            />
          )}

          {/* Live device frame — docked so the canvas stays editable above it
              and every change re-renders here immediately. */}
          {previewOpen && (
            <DevicePreview
              model={model}
              device={device}
              docked
              onDeviceChange={setDevice}
              onClose={() => setPreviewOpen(false)}
              onReset={studio.resetSandbox}
              resetting={studio.busy}
            />
          )}
        </div>
      </div>
    </div>
  );
}