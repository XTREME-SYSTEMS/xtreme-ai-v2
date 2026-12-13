import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, Sparkles, User, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { STARTER_PROMPTS } from "@/lib/canvasStudio";

// The in-app studio agent. It only sends instructions — every canvas change is
// applied server-side by applyCanvasMutation, the same path MCP clients use.
export default function ChatPanel({ chat = [], busy, error, onSend, disabled, embedded }) {
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.length, busy]);

  const submit = (value) => {
    const next = (value ?? text).trim();
    if (!next || busy || disabled) return;
    setText("");
    onSend(next);
  };

  const empty = chat.length <= 1;

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-black">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md border border-amber-400/40 bg-amber-400/10">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
        </div>
        <div className="text-xs font-semibold text-white">Studio agent</div>
        <span className="ml-auto text-[10px] uppercase tracking-wider text-white/35">live</span>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {chat.map((m) => {
          const isUser = m.role === "user";
          return (
            <div key={m.id} className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}>
              {!isUser && (
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5">
                  <Bot className="h-3.5 w-3.5 text-amber-300" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[85%] rounded-lg border px-2.5 py-2 text-xs leading-relaxed",
                  isUser
                    ? "border-amber-400/30 bg-amber-400/10 text-white"
                    : "border-white/10 bg-white/5 text-white/75"
                )}
              >
                {m.text}
              </div>
              {isUser && (
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5">
                  <User className="h-3.5 w-3.5 text-white/60" />
                </div>
              )}
            </div>
          );
        })}

        {busy && (
          <div className="flex items-center gap-2 text-[11px] text-white/45">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
            Working on the canvas…
          </div>
        )}
      </div>

      {error && (
        <div className="mx-3 mb-2 flex items-start gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[11px] text-red-300">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {empty && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-2">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => submit(p)}
              disabled={busy || disabled}
              className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] text-white/55 transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="border-t border-white/10 p-2">
        <div className="flex items-end gap-2 rounded-lg border border-white/15 bg-zinc-950 px-2 py-1.5 focus-within:border-amber-400/60">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={embedded ? 1 : 2}
            placeholder="Tell the studio what to change…"
            disabled={disabled}
            className="max-h-28 min-h-[24px] flex-1 resize-none bg-transparent text-xs text-white placeholder-white/30 outline-none"
          />
          <button
            type="button"
            onClick={() => submit()}
            disabled={busy || disabled || !text.trim()}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-400 text-black transition-opacity hover:opacity-90 disabled:opacity-30"
            aria-label="Send instruction"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}