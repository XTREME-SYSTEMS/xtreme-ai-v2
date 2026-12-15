import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Check, AlertTriangle, ArrowRight, Loader2 } from "lucide-react";

const INVENTORY = [
  { label: "Entities", value: "107" },
  { label: "Backend functions", value: "~160" },
  { label: "Workflows", value: "29" },
  { label: "Agents", value: "10" },
];

const PATHS = [
  {
    key: "new_app",
    title: "New app or branch",
    tagline: "Clean room rebuild",
    pros: [
      "Production app keeps running untouched during the build",
      "No legacy routes, dead pages or duplicated recovery logic",
      "Simple rollback: abandon the branch, nothing was replaced",
    ],
    cons: [
      "Rebuilds auth, payments and tenancy from zero",
      "Two systems to maintain until cutover",
      "History and records need a planned migration",
    ],
    cost: "Higher upfront",
    risk: "Low",
    migration: "Export records, import after parity checks",
    rollback: "Abandon branch — zero impact",
  },
  {
    key: "refactor",
    title: "Refactor the current app",
    tagline: "Keep what works",
    pros: [
      "Keeps working auth, payments, RLS and client data in place",
      "Faster to a usable builder experience",
      "One system to maintain from day one",
    ],
    cons: [
      "Legacy pages and duplicate functions must be removed deliberately",
      "Higher regression risk while routes are retired",
      "Rollback depends on backups, not a branch",
    ],
    cost: "Lower upfront",
    risk: "Medium",
    migration: "In place, with backup before route removal",
    rollback: "Restore from backup",
  },
];

export default function XtremePaths() {
  const [project, setProject] = useState(null);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    (async () => {
      const page = await base44.entities.XtremeProject.list({ sort: "-created_date", limit: 1 });
      setProject(page.items?.[0] || null);
    })();
  }, []);

  const choose = async (path) => {
    if (!project) return;
    setSaving(path);
    try {
      await base44.entities.XtremeProject.update(project.id, { path });
      setProject({ ...project, path });
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] px-4 py-8 text-[#f5f5f5] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFEA00]">Delivery path</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Rebuild it clean, or refactor what exists</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#8a8a8a]">
            Both paths end in the same Xtreme Builder. The difference is what you risk while you get there.
            Nothing is deleted until a path is chosen and a backup exists.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {INVENTORY.map((i) => (
            <div key={i.label} className="rounded-lg border border-[#1e1e1e] bg-[#101010] px-3 py-2">
              <div className="text-lg font-bold text-[#FFEA00]">{i.value}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#6b6b6b]">{i.label}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {PATHS.map((p) => (
            <div
              key={p.key}
              className={`rounded-xl border bg-[#101010] p-5 ${
                project?.path === p.key ? "border-[#FFEA00]" : "border-[#1e1e1e]"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-[15px] font-semibold">{p.title}</h2>
                  <p className="text-[11px] text-[#6b6b6b]">{p.tagline}</p>
                </div>
                {p.key === "new_app" && (
                  <span className="rounded bg-[#FFEA00] px-2 py-0.5 text-[9px] font-bold uppercase text-black">
                    Recommended
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-1.5">
                {p.pros.map((x) => (
                  <div key={x} className="flex gap-2 text-[12px] text-[#c9c9c9]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" /> {x}
                  </div>
                ))}
                {p.cons.map((x) => (
                  <div key={x} className="flex gap-2 text-[12px] text-[#8a8a8a]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFEA00]" /> {x}
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#1e1e1e] pt-3 text-[11px]">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#5c5c5c]">Cost</div>
                  <div className="text-[#c9c9c9]">{p.cost}</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#5c5c5c]">Risk</div>
                  <div className="text-[#c9c9c9]">{p.risk}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-[9px] uppercase tracking-wider text-[#5c5c5c]">Rollback</div>
                  <div className="text-[#c9c9c9]">{p.rollback}</div>
                </div>
              </div>

              <button
                onClick={() => choose(p.key)}
                disabled={!project || saving === p.key}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFEA00] px-3 py-2 text-[12px] font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {saving === p.key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
                Choose this path
              </button>
            </div>
          ))}
        </div>

        <p className="mt-5 text-[11px] text-[#5c5c5c]">
          {project
            ? `Applies to “${project.name}”. Current choice: ${project.path}.`
            : "Create a project first — the choice is saved against it."}
        </p>
      </div>
    </div>
  );
}