import { useState } from "react";
import { Monitor, Smartphone, ExternalLink, Lock } from "lucide-react";

export default function XtremePreview({ project }) {
  const [device, setDevice] = useState("desktop");
  const sandbox = project.sandbox_ready;

  return (
    <section className="flex h-full flex-col border-l border-[#1e1e1e] bg-[#0d0d0d]">
      <div className="flex items-center justify-between border-b border-[#1e1e1e] px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setDevice("desktop")}
            className={`rounded p-1.5 ${device === "desktop" ? "bg-[#1f1f1f] text-[#FFEA00]" : "text-[#6b6b6b] hover:text-[#c9c9c9]"}`}
            title="Desktop preview"
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setDevice("mobile")}
            className={`rounded p-1.5 ${device === "mobile" ? "bg-[#1f1f1f] text-[#FFEA00]" : "text-[#6b6b6b] hover:text-[#c9c9c9]"}`}
            title="Mobile preview"
          >
            <Smartphone className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[#6b6b6b]">
          {sandbox ? <ExternalLink className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
          {sandbox ? "sandbox" : "no preview"}
        </div>
      </div>

      <div className="flex flex-1 items-start justify-center overflow-auto p-4">
        <div
          className={`w-full overflow-hidden rounded-lg border border-[#242424] bg-[#0f0f0f] transition-all ${
            device === "mobile" ? "max-w-[280px]" : "max-w-full"
          }`}
        >
          <div className="flex items-center gap-1.5 border-b border-[#1e1e1e] bg-[#141414] px-2 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#333]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#333]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#333]" />
            <span className="ml-2 truncate text-[9px] text-[#6b6b6b]">
              {sandbox ? project.preview_url : "preview appears after the build stage"}
            </span>
          </div>

          {sandbox ? (
            <div className="p-4">
              <div className="mb-3 h-24 rounded bg-gradient-to-br from-[#1c1c1c] to-[#111]" />
              <div className="mb-2 h-3 w-2/3 rounded bg-[#1e1e1e]" />
              <div className="mb-1 h-2 w-full rounded bg-[#161616]" />
              <div className="mb-1 h-2 w-5/6 rounded bg-[#161616]" />
              <div className="mt-3 h-7 w-28 rounded bg-[#FFEA00]/80" />
            </div>
          ) : (
            <div className="flex h-56 flex-col items-center justify-center gap-2 px-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#242424]">
                <Lock className="h-4 w-4 text-[#4a4a4a]" />
              </div>
              <p className="text-[11px] text-[#6b6b6b]">
                The sandbox is empty. Run the build stage to generate a live preview.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#1e1e1e] px-3 py-2 text-[10px] text-[#6b6b6b]">
        {device === "desktop" ? "1440px viewport" : "390px viewport"} · sandboxed
      </div>
    </section>
  );
}