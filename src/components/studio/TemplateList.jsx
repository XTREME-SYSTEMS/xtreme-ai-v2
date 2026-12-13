import { LayoutTemplate } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studioTemplates";

// Standard build-step templates, draggable onto the board. Dropping one
// creates a canvas node at the drop position.
export default function TemplateList() {
  const groups = STUDIO_TEMPLATES.reduce((acc, tpl) => {
    acc[tpl.group] = acc[tpl.group] || [];
    acc[tpl.group].push(tpl);
    return acc;
  }, {});

  const drag = (e, tpl) => {
    e.dataTransfer.setData(
      "application/x-studio-item",
      JSON.stringify({ kind: "template", template: tpl })
    );
    e.dataTransfer.setData("text/plain", tpl.label);
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 pb-3">
      <p className="px-1 pt-1 text-[10px] text-white/35">Drag a block onto the canvas.</p>
      {Object.entries(groups).map(([group, items]) => (
        <div key={group}>
          <div className="px-1 pb-1 text-[9px] font-semibold uppercase tracking-wider text-white/25">
            {group}
          </div>
          <div className="space-y-1">
            {items.map((tpl) => (
              <div
                key={tpl.key}
                draggable
                onDragStart={(e) => drag(e, tpl)}
                className="flex cursor-grab items-start gap-2 rounded-lg border border-white/10 bg-zinc-900/60 px-2 py-1.5 transition-colors hover:border-amber-400/50 active:cursor-grabbing"
              >
                <LayoutTemplate className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/70" />
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-medium text-white">{tpl.label}</div>
                  <div className="truncate text-[9px] text-white/40">{tpl.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}