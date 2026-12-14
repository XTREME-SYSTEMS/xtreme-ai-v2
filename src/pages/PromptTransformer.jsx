import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import GoalComposer from "@/components/transformer/GoalComposer";
import StageProgress from "@/components/transformer/StageProgress";
import BlueprintPanel from "@/components/transformer/BlueprintPanel";
import ResearchPanels from "@/components/transformer/ResearchPanels";
import DocsPanel from "@/components/transformer/DocsPanel";
import DashboardStats from "@/components/transformer/DashboardStats";
import BuildHistory from "@/components/transformer/BuildHistory";

const STAGES = ["maximize", "research", "documents"];

export default function PromptTransformer() {
  const [goal, setGoal] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [stack, setStack] = useState(["base44"]);

  const [builds, setBuilds] = useState([]);
  const [active, setActive] = useState(null);
  const [docs, setDocs] = useState([]);
  const [tab, setTab] = useState("blueprint");

  const [stage, setStage] = useState("idle");
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDocs = async (buildId) => {
    const page = await base44.entities.BuildDoc.filter({ build_id: buildId }, { sort: "order", limit: 100 });
    setDocs(page.items || []);
  };

  const selectBuild = async (build) => {
    setActive(build);
    setStage(build.status === "complete" ? "done" : "idle");
    setTab("blueprint");
    await loadDocs(build.id);
  };

  useEffect(() => {
    (async () => {
      try {
        const page = await base44.entities.UniversalBuild.list({ sort: "-created_date", limit: 20 });
        const items = page.items || [];
        setBuilds(items);
        if (items.length) await selectBuild(items[0]);
      } catch (e) {
        setError(e?.message || "Could not load your builds");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const run = async () => {
    if (!goal.trim() || running) return;
    setError(null);
    setRunning(true);
    setDocs([]);
    try {
      const created = await base44.entities.UniversalBuild.create({
        goal: goal.trim(),
        industry,
        location,
        target_stack: stack,
        status: "maximizing",
      });
      setActive(created);
      setBuilds((prev) => [created, ...prev]);
      setTab("blueprint");

      for (const s of STAGES) {
        setStage(s);
        await base44.functions.invoke("transformPrompt", { build_id: created.id, stage: s });
        const fresh = await base44.entities.UniversalBuild.get(created.id);
        setActive(fresh);
      }

      await loadDocs(created.id);
      setStage("done");
      setTab("documents");
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "The transformer stopped early");
      setStage("error");
    } finally {
      setRunning(false);
    }
  };

  const tabs = [
    { key: "blueprint", label: "Blueprint" },
    { key: "benchmark", label: "Benchmark" },
    { key: "research", label: "Research" },
    { key: "opensource", label: "Open source" },
    { key: "llms", label: "Free LLMs" },
    { key: "documents", label: `Documents${docs.length ? ` (${docs.length})` : ""}` },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="xa-gold flex h-11 w-11 items-center justify-center rounded-xl border border-black">
            <Sparkles className="h-5 w-5 text-black" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-black">Prompt Transformer</h1>
            <p className="mt-0.5 max-w-xl text-sm text-black/50">
              A minimal goal becomes a benchmarked, fully documented build — stored here and reachable over your MCP server.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-black/10 bg-black/[0.03] px-3 py-1 text-[11px] font-semibold text-black/55">
          {builds.length} {builds.length === 1 ? "build" : "builds"}
        </span>
      </div>

      <DashboardStats builds={builds} docs={docs} active={active} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-4">
          <GoalComposer
            goal={goal} setGoal={setGoal}
            industry={industry} setIndustry={setIndustry}
            location={location} setLocation={setLocation}
            stack={stack} setStack={setStack}
            onRun={run} running={running}
          />

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {(running || stage === "error") && <StageProgress stage={stage} />}

          {loading ? (
            <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-10 text-sm text-black/45">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading your builds…
            </div>
          ) : active ? (
            <div className="space-y-3">
              <div className="flex gap-1 overflow-x-auto rounded-xl border border-black/10 bg-black/[0.03] p-1">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs transition-all",
                      tab === t.key
                        ? "border-black/10 bg-white font-semibold text-black shadow-sm"
                        : "border-transparent text-black/55 hover:bg-white/60 hover:text-black"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {tab === "blueprint" && <BlueprintPanel build={active} />}
              {tab === "benchmark" && (
                <ResearchPanels build={{ ...active, industry_research: {}, open_source: [], free_llms: [], risks: [], standards: [] }} />
              )}
              {tab === "research" && (
                <ResearchPanels build={{ ...active, benchmarks: [], open_source: [], free_llms: [] }} />
              )}
              {tab === "opensource" && (
                <ResearchPanels build={{ ...active, benchmarks: [], industry_research: {}, free_llms: [], risks: [], standards: [] }} />
              )}
              {tab === "llms" && (
                <ResearchPanels build={{ ...active, benchmarks: [], industry_research: {}, open_source: [], risks: [], standards: [] }} />
              )}
              {tab === "documents" && <DocsPanel docs={docs} />}
            </div>
          ) : (
            <div className="rounded-xl border border-black/10 bg-white p-10 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-black/20" />
              <p className="mt-2 text-sm text-black/45">No builds yet. Type a goal above and transform it.</p>
            </div>
          )}
        </div>

        <aside className="min-w-0">
          <BuildHistory builds={builds} activeId={active?.id} onSelect={selectBuild} />
        </aside>
      </div>
    </div>
  );
}