const STACK_LABELS = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  auth: "Auth",
  deploy: "Deploy",
  ai: "AI / LLM",
  mcp: "MCP / Tools",
};

function Section({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h4>
      <ul className="space-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2 text-sm text-foreground">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
            <span className="leading-snug">{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BlueprintPanel({ build }) {
  const stack = build.stack || {};

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-2 text-sm font-semibold text-foreground">Maximized brief</h3>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {build.maximized_prompt || "—"}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Recommended stack</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(STACK_LABELS).map(([key, label]) => (
            <div key={key} className="rounded-lg border border-border bg-background p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
              <div className="mt-0.5 text-sm text-foreground">{stack[key] || "—"}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <Section title="Objectives" items={build.objectives} />
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Section title="Success metrics" items={build.success_metrics} />
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Section title="Constraints" items={build.constraints} />
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Section title="Open questions" items={build.open_questions} />
        </div>
      </div>
    </div>
  );
}