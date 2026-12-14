import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Map as MapIcon } from "lucide-react";
import { PhaseCard } from "@/components/roadmap/PhaseCard";

const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

export default function SystemRoadmap() {
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const load = async () => {
    const res = await base44.entities.SystemPhase.list({ sort: "number", limit: 50 }).catch(() => []);
    setPhases(asItems(res));
  };

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, []);

  const seed = async () => {
    setSeeding(true);
    try {
      await base44.functions.invoke("seedOperatorSystem", {});
      await load();
    } finally {
      setSeeding(false);
    }
  };

  const advance = async (phase, status) => {
    setPhases((prev) => prev.map((p) => (p.id === phase.id ? { ...p, status } : p)));
    await base44.entities.SystemPhase.update(phase.id, { status });
  };

  const done = phases.filter((p) => p.status === "done").length;
  const pct = phases.length ? Math.round((done / phases.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">Roadmap</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-black">Build order</h1>
          <p className="mt-1 max-w-xl text-sm text-black/50">
            Phases run in dependency order. A phase only starts once the ones it depends on are done.
          </p>
        </div>
        <div className="min-w-[160px]">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-black/40">
            <span>Progress</span>
            <span>{pct}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
            <div className="xa-gold h-full rounded-full" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-10 text-sm text-black/45">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading the roadmap…
        </div>
      ) : phases.length === 0 ? (
        <div className="rounded-xl border border-black/10 bg-white p-10 text-center">
          <MapIcon className="mx-auto h-7 w-7 text-black/20" />
          <p className="mt-2 text-sm text-black/45">The roadmap hasn't been built yet.</p>
          <button
            onClick={seed}
            disabled={seeding}
            className="xa-gold mt-4 inline-flex items-center gap-2 rounded-lg border border-black px-4 py-2 text-sm font-bold disabled:opacity-50"
          >
            {seeding && <Loader2 className="h-4 w-4 animate-spin" />} Build the roadmap
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {phases.map((phase) => (
            <PhaseCard key={phase.id} phase={phase} onAdvance={advance} />
          ))}
        </div>
      )}
    </div>
  );
}