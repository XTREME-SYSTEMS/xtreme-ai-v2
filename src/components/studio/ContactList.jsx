import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Link2, RefreshCw, UserRound } from "lucide-react";

const CONTACTS_CONNECTOR = "6ad9dfffef86c988847dbbe8";

// Latest Google contacts, draggable onto the canvas. Follows the app-user
// connector rules: the fetch doubles as the connection check, and the OAuth
// popup is polled so the list refreshes the moment consent finishes.
export default function ContactList() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke("listGoogleContacts", {});
      setContacts(res.data?.contacts || []);
      setConnected(true);
      setError("");
    } catch (e) {
      setConnected(false);
      setError(e?.response?.data?.error || "Google Contacts isn't connected yet.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const connect = async () => {
    try {
      const url = await base44.connectors.connectAppUser(CONTACTS_CONNECTOR);
      const popup = window.open(url, "_blank");
      const timer = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(timer);
          fetchContacts();
        }
      }, 500);
    } catch (e) {
      setError("Couldn't open the Google consent screen.");
    }
  };

  const drag = (e, contact) => {
    const payload = JSON.stringify({ kind: "contact", contact });
    e.dataTransfer.setData("application/x-studio-item", payload);
    e.dataTransfer.setData("text/plain", contact.name || contact.email || "contact");
    e.dataTransfer.effectAllowed = "copy";
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-[11px] text-white/40">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" /> Loading contacts…
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <Link2 className="h-5 w-5 text-amber-400" />
        <p className="text-[11px] text-white/55">{error}</p>
        <button
          type="button"
          onClick={connect}
          className="rounded-md bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-black hover:opacity-90"
        >
          Connect Google Contacts
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-3 py-1.5">
        <span className="text-[10px] uppercase tracking-wider text-white/35">
          {contacts.length} contacts
        </span>
        <button
          type="button"
          onClick={fetchContacts}
          className="rounded p-1 text-white/40 hover:text-amber-300"
          aria-label="Refresh contacts"
        >
          <RefreshCw className="h-3 w-3" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {contacts.length === 0 && (
          <p className="px-2 py-6 text-center text-[11px] text-white/35">
            No contacts found in this Google account.
          </p>
        )}
        {contacts.map((c) => (
          <div
            key={c.id}
            draggable
            onDragStart={(e) => drag(e, c)}
            className="flex cursor-grab items-center gap-2 rounded-lg border border-white/10 bg-zinc-900/60 px-2 py-1.5 transition-colors hover:border-amber-400/50 active:cursor-grabbing"
            title="Drag onto the canvas to personalize a block"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black text-[9px] font-semibold text-white/60">
              {c.photo ? (
                <img src={c.photo} alt="" className="h-6 w-6 rounded-full object-cover" />
              ) : (
                <UserRound className="h-3 w-3" />
              )}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[11px] font-medium text-white">{c.name || c.email}</div>
              <div className="truncate text-[9px] text-white/40">{c.company || c.email || c.phone}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}