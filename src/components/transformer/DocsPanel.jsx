import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { FileText, Copy, Check } from "lucide-react";

export default function DocsPanel({ docs }) {
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const active = docs[idx];

  if (!docs.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <FileText className="mx-auto h-7 w-7 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">The document set is written in the last stage.</p>
      </div>
    );
  }

  const copy = async () => {
    await navigator.clipboard?.writeText(active.content || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <div className="rounded-xl border border-border bg-card p-2">
        <div className="max-h-[520px] space-y-0.5 overflow-y-auto">
          {docs.map((d, i) => (
            <button
              key={d.id || d.key}
              onClick={() => setIdx(i)}
              className={`block w-full rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                i === idx
                  ? "bg-primary/15 font-semibold text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {d.title || d.key}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">{active.title || active.key}</h3>
            {active.summary && <p className="mt-0.5 text-xs text-muted-foreground">{active.summary}</p>}
          </div>
          <button
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <div className="prose-sm max-w-none text-sm leading-relaxed text-foreground/90">
          <ReactMarkdown>{active.content || ""}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}