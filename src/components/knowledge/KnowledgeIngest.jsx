import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { AlertCircle, Link2, Loader2 } from "lucide-react";

export default function KnowledgeIngest({ onIngested }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    const value = url.trim();
    if (!value || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("ingestKnowledgeUrl", { url: value });
      if (res?.data?.error) throw new Error(res.data.error);
      onIngested(res.data.document);
      setUrl("");
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Could not ingest that URL");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-lg border border-[#1e1e1e] bg-[#101010] p-3">
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5c5c5c]" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/page-to-learn-from"
            inputMode="url"
            className="w-full rounded-md border border-[#242424] bg-[#0a0a0a] py-2 pl-8 pr-2 text-[12px] text-[#e8e8e8] placeholder:text-[#5c5c5c] focus:border-[#FFEA00] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy || !url.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#FFEA00] px-3 py-2 text-[11px] font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
          {busy ? "Reading page…" : "Ingest URL"}
        </button>
      </form>

      {error && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md border border-[#7f1d1d] bg-[#2a0f0f] px-2 py-1.5 text-[11px] leading-snug text-[#fca5a5]">
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" /> {error}
        </div>
      )}
    </div>
  );
}