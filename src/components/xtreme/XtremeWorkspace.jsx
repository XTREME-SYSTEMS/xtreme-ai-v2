import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { FolderTree, Loader2, ExternalLink, Copy, Check, AlertCircle } from "lucide-react";

export default function XtremeWorkspace() {
  const [folderId, setFolderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await base44.functions.invoke("xbBootstrapWorkspace", {
        root_folder_id: folderId.trim(),
      });
      setResult(res.data);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Bootstrap failed");
    } finally {
      setBusy(false);
    }
  };

  const copyScript = async () => {
    await navigator.clipboard?.writeText(result?.apps_script || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="mt-5 rounded-lg border border-[#1e1e1e] bg-[#101010] p-3">
      <div className="mb-2 flex items-center gap-2">
        <FolderTree className="h-3.5 w-3.5 text-[#FFEA00]" />
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b6b6b]">
          Drive workspace
        </h3>
      </div>

      <input
        value={folderId}
        onChange={(e) => setFolderId(e.target.value)}
        placeholder="Drive folder ID (blank = create a new one)"
        className="w-full rounded-md border border-[#242424] bg-[#0a0a0a] px-2 py-1.5 text-[11px] text-[#e8e8e8] placeholder:text-[#5c5c5c] focus:border-[#FFEA00] focus:outline-none"
      />

      <button
        onClick={run}
        disabled={busy}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#FFEA00] px-2 py-1.5 text-[11px] font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <FolderTree className="h-3 w-3" />}
        {busy ? "Building folders…" : "Bootstrap Drive workspace"}
      </button>

      {error && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md border border-[#7f1d1d] bg-[#2a0f0f] px-2 py-1.5 text-[10px] leading-snug text-[#fca5a5]">
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" /> {error}
        </div>
      )}

      {result?.ok && (
        <div className="mt-2 space-y-1.5">
          <p className="text-[10px] text-[#6b6b6b]">
            {result.folders?.length || 0} folders in {result.connected_email}
          </p>
          {result.root_url && (
            <a
              href={result.root_url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[10px] text-[#FFEA00] underline"
            >
              <ExternalLink className="h-3 w-3" /> Open workspace root
            </a>
          )}
          {result.index_url && (
            <a
              href={result.index_url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[10px] text-[#FFEA00] underline"
            >
              <ExternalLink className="h-3 w-3" /> Open INDEX.md
            </a>
          )}
          <button
            onClick={copyScript}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#2a2a2a] px-2 py-1.5 text-[10px] text-[#c9c9c9] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00]"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? "Apps Script copied" : "Copy Apps Script automation"}
          </button>
        </div>
      )}
    </div>
  );
}