import { Sparkles, Loader2, ArrowRight } from "lucide-react";

const EXAMPLES = [
  "AI receptionist for a flooring company",
  "Marketplace connecting contractors with homeowners",
  "Internal ops dashboard for a 12-person agency",
];

const PLATFORMS = ["base44", "github", "vercel", "aws", "chatgpt", "openai"];

export default function GoalComposer({
  goal, setGoal, industry, setIndustry, location, setLocation,
  stack, setStack, onRun, running,
}) {
  const toggle = (p) => {
    setStack(stack.includes(p) ? stack.filter((s) => s !== p) : [...stack, p]);
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Start with a goal</h2>
          <p className="text-xs text-muted-foreground">One line is enough — the transformer does the rest.</p>
        </div>
      </div>

      <textarea
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        rows={3}
        placeholder="e.g. build me an AI receptionist that books flooring estimates"
        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
      />

      <div className="mt-2 flex flex-wrap gap-1.5">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setGoal(ex)}
            className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
          >
            {ex}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder="Industry (optional)"
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City / region (optional)"
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mt-3">
        <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Platforms to consider
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => toggle(p)}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                stack.includes(p)
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border text-muted-foreground hover:border-primary"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onRun}
        disabled={running || !goal.trim()}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        {running ? "Transforming…" : "Transform this goal"}
      </button>
    </div>
  );
}