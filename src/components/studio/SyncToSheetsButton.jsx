import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ExternalLink, FileSpreadsheet, Loader2 } from "lucide-react";

const SHEETS_CONNECTOR = "69db1fad3c50db37ad0ce8dd";

// Mirrors the canvas into Google Sheets. The first sync creates the sheet and
// the function remembers its id on the canvas; later syncs rewrite the rows.
export default function SyncToSheetsButton({ canvasId }) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setUrl("");
    setError("");
  }, [canvasId]);

  const sync = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("syncCanvasToSheets", { canvas_id: canvasId });
      setUrl(res.data?.sheet_url || "");
    } catch (e) {
      const data = e?.response?.data || {};
      if (data.needs_connection) {
        try {
          const authUrl = await base44.connectors.connectAppUser(SHEETS_CONNECTOR);
          const popup = window.open(authUrl, "_blank");
          const timer = setInterval(() => {
            if (!popup || popup.closed) {
              clearInterval(timer);
              sync();
            }
          }, 500);
        } catch {
          setError("Couldn't open the Google consent screen.");
        }
      } else {
        setError(data.error || "Sync failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={sync}
        disabled={busy || !canvasId}
        title={error || "Sync canvas to Google Sheets"}
        className="flex items-center gap-1 rounded-md border border-white/15 px-2 py-1 text-[10px] font-medium text-white/65 transition-colors hover:border-emerald-400/50 hover:text-emerald-300 disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <FileSpreadsheet className="h-3 w-3" />
        )}
        Sheets
      </button>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded p-1 text-emerald-300 hover:text-emerald-200"
          title="Open the synced sheet"
        >
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}