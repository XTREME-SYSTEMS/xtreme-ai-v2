import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import StudioWorkspace from "@/components/studio/StudioWorkspace";

// Standalone Build Studio — chat on the left, live canvas on the right.
// The canvas lives in the CanvasStudio entity, which the app's MCP server
// exposes, so a connected GPT client edits the same canvas live.
export default function BuildStudio() {
  const [params] = useSearchParams();
  const buildId = params.get("build") || "";
  const canvasId = params.get("canvas") || "";

  return (
    <div className="flex h-[calc(100vh-6.5rem)] min-h-[560px] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/10">
            <Sparkles className="h-4 w-4 text-amber-400" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-white">Build Studio</h1>
            <p className="text-[11px] text-white/45">
              Chat drives the canvas. Every change is saved and shared with connected AI clients.
            </p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {buildId && (
            <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-1 text-[10px] font-medium text-amber-300">
              Build canvas
            </span>
          )}
          <Link
            to={buildId ? "/auto-builder" : "/autonomous-system"}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-white/60 transition-colors hover:border-amber-400/50 hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <StudioWorkspace canvasId={canvasId} buildId={buildId} />
      </div>
    </div>
  );
}