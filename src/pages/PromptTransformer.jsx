import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, AlertCircle, Loader2 } from "lucide-react";
import GoalComposer from "@/components/transformer/GoalComposer";
import StageProgress from "@/components/transformer/StageProgress";
import BlueprintPanel from "@/components/transformer/BlueprintPanel";
import ResearchPanels from "@/components/transformer/ResearchPanels";
import DocsPanel from "@/components/transformer/DocsPanel";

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
    <div className="mx-auto max-w-6xl space-y-5 pb-16">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-primary/10">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Prompt Transformer</h1>
          <p className="text-sm text-muted-foreground">
            A minimal goal becomes a benchmarked, fully documented build — stored here and reachable over your MCP server.
          </p>
        </div>
      </div>

      <GoalComposer
        goal={goal} setGoal={setGoal}
        industry={industry} setIndustry={setIndustry}
        location={location} setLocation={setLocation}
        stack={stack} setStack={setStack}
        onRun={run} running={running}
      />

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <span>{error}</span>
        </div>
      )}

      {(running || stage === "error") && <StageProgress stage={stage} />}

      {builds.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {builds.slice(0, 8).map((b) => (
            <button
              key={b.id}
              onClick={() => selectBuild(b)}
              className={`max-w-[220px] truncate rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
                active?.id === b.id
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border text-muted-foreground hover:border-primary"
              }`}
            >
              {b.title || b.goal}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" /> Loading your builds…
        </div>
      ) : active ? (
        <div className="space-y-4">
          <div className="flex gap-1 overflow-x-auto border-b border-border">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                  tab === t.key
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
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
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">
            No builds yet. Type a goal above and transform it.
          </p>
        </div>
      )}
    </div>
  );
}