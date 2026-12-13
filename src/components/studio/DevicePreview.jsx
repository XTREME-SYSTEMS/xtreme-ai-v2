import { Monitor, Smartphone, Tablet, X, RotateCcw, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PREVIEW_DEVICES, DEVICE_WIDTH } from "@/lib/canvasStudio";

const DEVICE_ICONS = { desktop: Monitor, tablet: Tablet, mobile: Smartphone };

// Renders the canvas as a composed site inside a device frame. This is a
// sandbox: it only reads canvas nodes and never touches client records.
function PreviewSite({ model }) {
  const { brand, sections } = model;
  const primary = brand.primary || "#FFEA00";

  return (
    <div className="min-h-full bg-black text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-md" style={{ background: primary }} />
          <span className="text-sm font-bold tracking-tight">{brand.name}</span>
        </div>
        <nav className="hidden gap-4 text-[11px] text-white/50 sm:flex">
          <span>Services</span>
          <span>Work</span>
          <span>Contact</span>
        </nav>
      </header>

      {sections.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-sm font-medium text-white/60">Nothing to preview yet</p>
          <p className="max-w-xs text-xs text-white/35">
            Add a website section on the canvas and it appears here instantly.
          </p>
        </div>
      ) : (
        <div>
          {sections.map((section, i) => {
            const isHero = i === 0;
            return (
              <section
                key={section.id}
                className={cn(
                  "border-b border-white/5 px-5",
                  isHero ? "py-10" : "py-7",
                  isHero && "bg-[radial-gradient(ellipse_at_top,rgba(255,234,0,0.12),transparent_65%)]"
                )}
              >
                {!isHero && (
                  <div className="mb-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/35">
                    {section.title}
                  </div>
                )}
                <h2
                  className={cn("font-bold leading-tight tracking-tight", isHero ? "text-2xl sm:text-3xl" : "text-lg")}
                >
                  {section.headline}
                </h2>
                {section.body && (
                  <p className={cn("mt-2 max-w-xl leading-relaxed text-white/55", isHero ? "text-sm" : "text-xs")}>
                    {section.body}
                  </p>
                )}
                {section.cta && (
                  <button
                    type="button"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[11px] font-bold text-black"
                    style={{ background: primary }}
                  >
                    {section.cta} <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      <footer className="px-5 py-6 text-[10px] text-white/30">
        © {new Date().getFullYear()} {brand.name}
        {brand.tagline ? ` · ${brand.tagline}` : ""}
      </footer>
    </div>
  );
}

export default function DevicePreview({
  model, device, onDeviceChange, onClose, onReset, resetting, docked = false,
}) {
  const width = DEVICE_WIDTH[device] || DEVICE_WIDTH.desktop;

  return (
    <div
      className={cn(
        "absolute z-30 flex flex-col bg-black",
        docked
          ? "inset-x-0 bottom-0 h-[62%] border-t border-white/15 shadow-[0_-12px_30px_rgba(0,0,0,0.65)]"
          : "inset-0 bg-black/92 backdrop-blur"
      )}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
        <div className="flex items-center gap-1 rounded-lg border border-white/15 p-0.5">
          {PREVIEW_DEVICES.map((d) => {
            const Icon = DEVICE_ICONS[d.value];
            const active = device === d.value;
            return (
              <button
                key={d.value}
                type="button"
                onClick={() => onDeviceChange(d.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-medium transition-colors",
                  active ? "bg-amber-400 text-black" : "text-white/55 hover:text-white"
                )}
              >
                <Icon className="h-3 w-3" /> {d.label}
              </button>
            );
          })}
        </div>
        <span className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-white/40">
          Sandbox preview
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onReset}
            disabled={resetting}
            className="flex items-center gap-1.5 rounded-md border border-white/15 px-2 py-1 text-[10px] font-medium text-white/60 transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-50"
          >
            {resetting ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
            Reset sandbox
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/15 p-1 text-white/60 transition-colors hover:text-white"
            aria-label="Close preview"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-5">
        <div
          className="mx-auto flex h-full max-h-full flex-col overflow-hidden rounded-2xl border-4 border-zinc-800 bg-black shadow-2xl shadow-black"
          style={{ width: `min(${width}px, 100%)` }}
        >
          <div className="flex items-center gap-1.5 border-b border-white/10 bg-zinc-900 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400/60" />
            <span className="h-2 w-2 rounded-full bg-amber-400/60" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/60" />
            <span className="ml-2 truncate text-[10px] text-white/30">preview.local</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <PreviewSite model={model} />
          </div>
        </div>
      </div>
    </div>
  );
}