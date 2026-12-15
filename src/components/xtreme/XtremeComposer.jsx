import { useState } from "react";
import { ArrowUp, Paperclip } from "lucide-react";

const SUGGESTIONS = [
  "Build a landing page for epoxy flooring in Boca Raton",
  "Add a quote form with square footage pricing",
  "Research competitors and propose an SEO plan",
];

export default function XtremeComposer({ mode, onSend, busy }) {
  const [value, setValue] = useState("");

  const submit = () => {
    const text = value.trim();
    if (!text || busy) return;
    onSend(text);
    setValue("");
  };

  return (
    <div className="border-t border-[#1e1e1e] bg-[#0a0a0a] p-3">
      <div className="mb-2 flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setValue(s)}
            className="rounded-md border border-[#222] px-2 py-1 text-[10px] text-[#8a8a8a] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00]"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#242424] bg-[#111] p-2">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={2}
          placeholder={
            mode === "autonomous"
              ? "Describe the outcome. It will plan, build and validate on its own."
              : mode === "hybrid"
              ? "Describe the change. You'll approve before it ships."
              : "Tell me exactly what to build."
          }
          className="w-full resize-none bg-transparent px-1 text-[13px] text-[#e8e8e8] placeholder:text-[#5c5c5c] focus:outline-none"
        />
        <div className="flex items-center justify-between px-1">
          <button className="text-[#6b6b6b] transition-colors hover:text-[#FFEA00]" title="Attach context">
            <Paperclip className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={submit}
            disabled={busy || !value.trim()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#FFEA00] px-2.5 py-1.5 text-[11px] font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" /> {busy ? "Working…" : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}