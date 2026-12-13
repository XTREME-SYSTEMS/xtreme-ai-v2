import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, Maximize2 } from "lucide-react";
import CanvasNode from "./CanvasNode";
import { cn } from "@/lib/utils";

const BOARD_WIDTH = 1040;
const NODE_W = 212;
const NODE_H = 84;

// The live canvas: nodes positioned on a dotted grid, edges drawn behind them.
// Drag positions are local while the pointer is down and committed to the
// canvas record on release.
export default function CanvasBoard({
  nodes, edges, selectedId, onSelect, onMove, onPatch, onDropItem, busy,
}) {
  const [scale, setScale] = useState(0.85);
  const [localPos, setLocalPos] = useState({});
  const dragRef = useRef(null);
  const boardRef = useRef(null);

  const boardHeight = useMemo(() => {
    const maxY = nodes.reduce((m, n) => Math.max(m, n.y || 0), 0);
    return Math.max(640, maxY + 200);
  }, [nodes]);

  // Drop a local drag offset once the saved node catches up with it, so the
  // node never snaps back while the mutation is in flight.
  useEffect(() => {
    setLocalPos((prev) => {
      const next = { ...prev };
      let changed = false;
      Object.entries(prev).forEach(([id, pos]) => {
        const saved = nodes.find((n) => n.id === id);
        if (!saved || (saved.x === pos.x && saved.y === pos.y)) {
          delete next[id];
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [nodes]);

  const posOf = (node) => localPos[node.id] || { x: node.x || 0, y: node.y || 0 };

  const handleDragStart = (e, node) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    onSelect(node.id);
    dragRef.current = {
      id: node.id,
      startX: e.clientX,
      startY: e.clientY,
      x: node.x || 0,
      y: node.y || 0,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / scale;
    const dy = (e.clientY - drag.startY) / scale;
    setLocalPos((prev) => ({
      ...prev,
      [drag.id]: {
        x: Math.max(0, Math.round(drag.x + dx)),
        y: Math.max(0, Math.round(drag.y + dy)),
      },
    }));
  };

  const endDrag = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    const pos = localPos[drag.id];
    if (pos && (pos.x !== drag.x || pos.y !== drag.y)) {
      const result = onMove(drag.id, pos.x, pos.y);
      // If the save failed, put the node back where the record has it.
      Promise.resolve(result).then((saved) => {
        if (!saved) {
          setLocalPos((prev) => {
            const next = { ...prev };
            delete next[drag.id];
            return next;
          });
        }
      });
    }
  };

  // Drop a contact or a template from the side panel: convert the pointer
  // position into board coordinates (accounting for scroll and zoom).
  const handleDrop = (e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/x-studio-item");
    if (!raw || !onDropItem) return;
    let item = null;
    try {
      item = JSON.parse(raw);
    } catch {
      return;
    }
    const el = boardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left + el.scrollLeft) / scale - NODE_W / 2;
    const y = (e.clientY - rect.top + el.scrollTop) / scale - NODE_H / 2;
    onDropItem(item, Math.max(0, Math.round(x)), Math.max(0, Math.round(y)));
  };

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-[#060606]">
      <div
        ref={boardRef}
        className="h-full w-full overflow-auto"
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerDown={(e) => {
          if (e.target === boardRef.current) onSelect(null);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDrop={handleDrop}
      >
        <div style={{ width: BOARD_WIDTH * scale, height: boardHeight * scale }} className="relative">
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: BOARD_WIDTH, height: boardHeight, transform: `scale(${scale})` }}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) onSelect(null);
            }}
          >
            {/* dotted grid */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.09) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* edges */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
              {edges.map((edge) => {
                const from = nodes.find((n) => n.id === edge.from);
                const to = nodes.find((n) => n.id === edge.to);
                if (!from || !to) return null;
                const a = posOf(from);
                const b = posOf(to);
                const x1 = a.x + NODE_W;
                const y1 = a.y + NODE_H / 2;
                const x2 = b.x;
                const y2 = b.y + NODE_H / 2;
                const curve = Math.max(40, Math.abs(x2 - x1) / 2);
                const d = `M ${x1} ${y1} C ${x1 + curve} ${y1}, ${x2 - curve} ${y2}, ${x2} ${y2}`;
                return (
                  <g key={edge.id}>
                    <path d={d} fill="none" stroke="rgba(255,234,0,0.28)" strokeWidth="1.5" />
                    <circle cx={x2} cy={y2} r="3" fill="rgba(255,234,0,0.5)" />
                  </g>
                );
              })}
            </svg>

            {nodes.map((node) => (
              <CanvasNode
                key={node.id}
                node={{ ...node, ...posOf(node) }}
                selected={selectedId === node.id}
                onSelect={onSelect}
                onDragStart={handleDragStart}
                onPatch={(patch) => onPatch(node.id, patch)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-950/90 p-1 backdrop-blur">
        <button
          type="button"
          onClick={() => setScale((s) => Math.max(0.4, Math.round((s - 0.1) * 10) / 10))}
          className="rounded p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Zoom out"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-9 text-center text-[10px] font-medium text-white/50">{Math.round(scale * 100)}%</span>
        <button
          type="button"
          onClick={() => setScale((s) => Math.min(1.4, Math.round((s + 0.1) * 10) / 10))}
          className="rounded p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Zoom in"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setScale(0.85)}
          className="rounded p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Reset zoom"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {busy && (
        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-black/80 px-2.5 py-1 text-[10px] font-medium text-amber-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
          syncing
        </div>
      )}

      {nodes.length === 0 && (
        <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-2 text-center")}>
          <p className="text-sm font-medium text-white/60">This canvas is empty</p>
          <p className="max-w-xs text-xs text-white/35">
            Ask the studio agent to add a section, or use the Add button above.
          </p>
        </div>
      )}
    </div>
  );
}