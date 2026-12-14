import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Building2, Loader2, Sparkles, Check } from "lucide-react";
import { KnowledgeEntryRow } from "@/components/knowledge/KnowledgeEntryRow";
import { cn } from "@/lib/utils";

const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

const STEPS = ["Researching the company", "Recovering brand and products", "Writing knowledge entries"];

export default function CompanyKnowledge() {
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [entries, setEntries] = useState([]);
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadEntries = async (profileId) => {
    const res = await base44.entities.KnowledgeEntry
      .filter({ company_id: profileId }, { sort: "-created_date", limit: 60 })
      .catch(() => []);
    setEntries(asItems(res));
  };

  const select = async (profile) => {
    setSelected(profile);
    await loadEntries(profile.id);
  };

  useEffect(() => {
    (async () => {
      const res = await base44.entities.CompanyProfile.list({ sort: "-created_date", limit: 30 }).catch(() => []);
      const items = asItems(res);
      setProfiles(items);
      if (items.length) await select(items[0]);
      setLoading(false);
    })();
  }, []);

  const ingest = async (e) => {
    e.preventDefault();
    if (!name.trim() || running) return;
    setRunning(true);
    setError(null);
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 4000);
    try {
      const res = await base44.functions.invoke("ingestCompany", {
        company_name: name.trim(),
        domain: domain.trim(),
      });
      const profile = res.data?.profile;
      if (profile) {
        setProfiles((prev) => [profile, ...prev.filter((p) => p.id !== profile.id)]);
        await select(profile);
        setName("");
        setDomain("");
      }
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Ingestion failed");
    } finally {
      clearInterval(timer);
      setRunning(false);
    }
  };

  const toggleEntry = async (entry) => {
    setEntries((prev) => prev.map((x) => (x.id === entry.id ? { ...x, approved: !x.approved } : x)));
    await base44.entities.KnowledgeEntry.update(entry.id, { approved: !entry.approved });
  };

  const approveProfile = async () => {
    if (!selected) return;
    const next = !selected.approved;
    setSelected({ ...selected, approved: next });
    setProfiles((prev) => prev.map((p) => (p.id === selected.id ? { ...p, approved: next } : p)));
    await base44.entities.CompanyProfile.update(selected.id, { approved: next });
  };

  const approvedCount = entries.filter((e) => e.approved).length;

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-24">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">Shared brain</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-black">Company knowledge</h1>
        <p className="mt-1 max-w-2xl text-sm text-black/50">
          Type in a company. The system recovers its branding, products and public knowledge, then holds every fact for your approval before an agent may use it.
        </p>
      </div>

      <form onSubmit={ingest} className="rounded-xl border border-black/10 bg-white p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Company name, e.g. Apex Epoxy Floors"
            className="min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder-black/35 focus:border-black focus:outline-none"
          />
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Domain (optional)"
            className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder-black/35 focus:border-black focus:outline-none sm:w-52"
          />
          <button
            type="submit"
            disabled={running || !name.trim()}
            className="xa-gold inline-flex items-center justify-center gap-2 rounded-lg border border-black px-4 py-2 text-sm font-bold disabled:opacity-50"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {running ? "Ingesting…" : "Ingest company"}
          </button>
        </div>

        {running && (
          <div className="mt-3 flex flex-wrap gap-2">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]",
                  i <= step ? "border-black/15 bg-amber-400/15 text-black" : "border-black/10 text-black/35"
                )}
              >
                {i < step ? <Check className="h-3 w-3" /> : i === step ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                {s}
              </span>
            ))}
          </div>
        )}

        {error && <p className="mt-3 rounded-lg border border-red-500/30 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      </form>

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-10 text-sm text-black/45">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading companies…
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-xl border border-black/10 bg-white p-10 text-center">
          <Building2 className="mx-auto h-7 w-7 text-black/20" />
          <p className="mt-2 text-sm text-black/45">No companies ingested yet. Start with your own.</p>
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="rounded-xl border border-black/10 bg-white p-2">
            <p className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">Companies</p>
            <div className="space-y-0.5">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  onClick={() => select(p)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors",
                    selected?.id === p.id ? "border-black/15 bg-amber-400/20 font-semibold text-black" : "border-transparent text-black/65 hover:bg-black/[0.04]"
                  )}
                >
                  <span className="truncate">{p.name}</span>
                  {p.approved && <Check className="ml-auto h-3 w-3 shrink-0 text-emerald-600" />}
                </button>
              ))}
            </div>
          </aside>

          <div className="space-y-4">
            <section className="rounded-xl border border-black/10 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-black">{selected?.name}</h2>
                  <p className="text-[11px] text-black/40">
                    {[selected?.industry, selected?.domain].filter(Boolean).join(" · ") || "No industry recorded"}
                  </p>
                </div>
                <button
                  onClick={approveProfile}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-[11px] font-bold transition-colors",
                    selected?.approved ? "border-emerald-600/40 bg-emerald-50 text-emerald-700" : "border-black/15 hover:border-black hover:bg-amber-400/20"
                  )}
                >
                  {selected?.approved ? "Approved for the brain" : "Approve profile"}
                </button>
              </div>

              {selected?.summary && <p className="mt-2 text-sm leading-relaxed text-black/60">{selected.summary}</p>}

              {selected?.brand?.tagline && (
                <p className="mt-2 text-xs italic text-black/45">“{selected.brand.tagline}”</p>
              )}

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  ["Products", selected?.products],
                  ["Services", selected?.services],
                  ["Locations", selected?.locations],
                  ["Differentiators", selected?.differentiators],
                ].map(([label, list]) => (
                  <div key={label}>
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/35">{label}</p>
                    {list?.length ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {list.map((item) => (
                          <span key={item} className="rounded-full border border-black/10 bg-black/[0.02] px-2 py-0.5 text-[10px] text-black/60">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] text-black/25">None found</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
              <header className="flex items-center gap-2 border-b border-black/10 px-4 py-3">
                <h2 className="text-sm font-semibold text-black">Knowledge entries</h2>
                <span className="rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[10px] font-bold text-black/55">
                  {approvedCount}/{entries.length} approved
                </span>
              </header>
              {entries.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-black/40">No entries for this company.</p>
              ) : (
                <div className="divide-y divide-black/[0.06]">
                  {entries.map((entry) => (
                    <KnowledgeEntryRow key={entry.id} entry={entry} onToggle={toggleEntry} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}