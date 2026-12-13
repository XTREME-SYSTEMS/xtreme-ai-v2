import { Trophy, Github, Cpu, MapPin, AlertTriangle } from "lucide-react";

function Card({ children }) {
  return <div className="rounded-xl border border-border bg-card p-5">{children}</div>;
}

function Empty({ text }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

export default function ResearchPanels({ build }) {
  const industry = build.industry_research || {};

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Top 3 similar systems</h3>
        </div>
        {!build.benchmarks?.length ? (
          <Empty text="No benchmarks yet." />
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {build.benchmarks.map((b, i) => (
              <div key={i} className="rounded-lg border border-border bg-background p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">{b.name}</span>
                  <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-foreground">
                    #{i + 1}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-muted-foreground">{b.what_it_is}</p>
                {b.strengths?.length > 0 && (
                  <ul className="mt-2 space-y-0.5">
                    {b.strengths.map((s, j) => (
                      <li key={j} className="text-[11px] text-foreground/80">+ {s}</li>
                    ))}
                  </ul>
                )}
                {b.weaknesses?.length > 0 && (
                  <ul className="mt-1 space-y-0.5">
                    {b.weaknesses.map((s, j) => (
                      <li key={j} className="text-[11px] text-muted-foreground">− {s}</li>
                    ))}
                  </ul>
                )}
                {b.url && (
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block truncate text-[11px] text-primary underline"
                  >
                    {b.url}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Industry research</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["Local", industry.local],
            ["Regional", industry.regional],
            ["National", industry.national],
          ].map(([label, text]) => (
            <div key={label} className="rounded-lg border border-border bg-background p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
              <p className="mt-1 text-xs leading-snug text-foreground/90">{text || "—"}</p>
            </div>
          ))}
        </div>
        {industry.summary && (
          <p className="mt-3 rounded-lg bg-muted p-3 text-xs leading-snug text-foreground/90">{industry.summary}</p>
        )}
        {industry.sources?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {industry.sources.map((s, i) => (
              <a key={i} href={s} target="_blank" rel="noreferrer" className="max-w-[220px] truncate text-[11px] text-primary underline">
                {s}
              </a>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Github className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Free open source to build on</h3>
        </div>
        {!build.open_source?.length ? (
          <Empty text="No repositories found yet." />
        ) : (
          <div className="space-y-2">
            {build.open_source.map((o, i) => (
              <div key={i} className="rounded-lg border border-border bg-background p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <a href={o.repo_url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-foreground underline">
                    {o.name}
                  </a>
                  {o.license && (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {o.license}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-snug text-muted-foreground">{o.what_it_is}</p>
                {o.why_fit && <p className="mt-1 text-xs leading-snug text-foreground/80">Fits: {o.why_fit}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Cpu className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Free LLM options</h3>
        </div>
        {!build.free_llms?.length ? (
          <Empty text="No model options yet." />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {build.free_llms.map((l, i) => (
              <div key={i} className="rounded-lg border border-border bg-background p-3">
                <div className="text-sm font-semibold text-foreground">{l.name}</div>
                <div className="text-[11px] text-muted-foreground">{l.provider}</div>
                <p className="mt-1 text-xs leading-snug text-foreground/80">{l.why}</p>
                {l.limits && <p className="mt-1 text-[11px] text-muted-foreground">Limits: {l.limits}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>

      {(build.risks?.length > 0 || build.standards?.length > 0) && (
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Risks & standards</h3>
          </div>
          <ul className="space-y-1">
            {(build.risks || []).map((r, i) => (
              <li key={i} className="text-xs leading-snug text-foreground/90">• {r}</li>
            ))}
          </ul>
          {build.standards?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {build.standards.map((s, i) => (
                <span key={i} className="rounded border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                  {s}
                </span>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}