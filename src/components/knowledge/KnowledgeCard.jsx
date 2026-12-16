import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, ExternalLink, Trash2 } from "lucide-react";

export default function KnowledgeCard({ doc, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    await base44.entities.KnowledgeDocument.delete(doc.id);
    onDeleted(doc.id);
  };

  return (
    <div className="rounded-lg border border-[#1e1e1e] bg-[#101010] p-3">
      <div className="flex items-start gap-2">
        <button onClick={() => setOpen((v) => !v)} className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5">
            <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-[#6b6b6b] transition-transform ${open ? "rotate-180" : ""}`} />
            <span className="truncate text-[12px] font-semibold text-[#e8e8e8]">{doc.title}</span>
          </div>
          <div className="mt-1 truncate pl-5 text-[10px] text-[#5c5c5c]">
            {doc.url} · {doc.word_count || 0} words
          </div>
        </button>
        <a
          href={doc.url}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 rounded p-1 text-[#6b6b6b] transition-colors hover:text-[#FFEA00]"
          title="Open source"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          onClick={() => (confirming ? remove() : setConfirming(true))}
          disabled={busy}
          className={`shrink-0 rounded p-1 transition-colors ${
            confirming ? "text-[#F87171]" : "text-[#6b6b6b] hover:text-[#F87171]"
          }`}
          title={confirming ? "Click again to delete" : "Delete"}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {doc.summary && <p className="mt-2 pl-5 text-[11px] leading-relaxed text-[#c9c9c9]">{doc.summary}</p>}

      {doc.tags?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 pl-5">
          {doc.tags.map((t) => (
            <span key={t} className="rounded border border-[#2a2a2a] px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-[#8a8a8a]">
              {t}
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="mt-3 space-y-2 border-t border-[#1e1e1e] pt-2 pl-5">
          {doc.key_facts?.length > 0 && (
            <ul className="space-y-1">
              {doc.key_facts.map((f) => (
                <li key={f} className="text-[11px] leading-snug text-[#c9c9c9]">
                  • {f}
                </li>
              ))}
            </ul>
          )}
          <p className="max-h-64 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed text-[#8a8a8a]">
            {doc.content}
          </p>
        </div>
      )}
    </div>
  );
}