import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Plus } from "lucide-react";
import HorizontalPipeline from "@/components/operator/HorizontalPipeline";
import { PORTAL_STEPS, getProductStepKeys } from "@/lib/portalSteps";
import { getProductTypePipeline } from "@/lib/buildProductTypes";
import { cn } from "@/lib/utils";

// AutoBuild.current_step → portal step key
const STEP_MAP = {
  profile: "business-profile",
  names: "business-name",
  vision: "strategy",
  strategy: "strategy",
  content: "content",
  logo: "logo",
  brand: "brand",
  website: "website",
  social: "social",
  video: "video",
  enhancements: "enhancements",
  review: "your-designs",
  signatures: "signatures",
  architecture: "system-architecture",
  data_model: "data-model",
  ui_system: "ui-system",
  codegen: "codegen",
  deploy: "deploy",
  system_review: "system-review",
};

const STATUS = {
  queued: "border-black/15 bg-black/[0.03] text-black/50",
  running: "border-amber-500/40 bg-amber-50 text-amber-800",
  paused: "border-yellow-500/40 bg-yellow-50 text-yellow-800",
  complete: "border-emerald-500/30 bg-emerald-50 text-emerald-700",
  failed: "border-red-500/30 bg-red-50 text-red-700",
};

const label = (s) => String(s || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

// Onboarding → … → signed contract. Nothing after the contract in this rail.
const stepsFor = (build) => {
  const keys = getProductStepKeys(getProductTypePipeline(build?.product_type));
  const cut = keys.indexOf("signatures");
  const ordered = cut >= 0 ? keys.slice(0, cut + 1) : keys;
  return ordered.map((key) => ({
    key,
    label: PORTAL_STEPS[key]?.label || label(key),
    to: PORTAL_STEPS[key]?.to,
  }));
};

export default function OperatorDashboard() {
  const [builds, setBuilds] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await base44.entities.AutoBuild.list({ sort: "-created_date", limit: 20 }).catch(() => []);
      const items = asItems(res);
      setBuilds(items);
      setActiveId(items[0]?.id || null);
      setLoading(false);
    })();
  }, []);

  const active = builds.find((b) => b.id === activeId) || builds[0] || null;
  const steps = stepsFor(active);
  const currentKey = STEP_MAP[active?.current_step] || null;
  const idx = steps.findIndex((s) => s.key === currentKey);
  const pct = !active ? 0 : active.status === "complete" ? 100 : Math.max(0, Math.round(((idx + 1) / steps.length) * 100));

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-20">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">Xtreme Builder · Auto builder</p>
          <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-black sm:text-2xl">
            {active ? active.business_name || "Untitled build" : "The pipeline"}
          </h1>
        </div>

        {active && (
          <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", STATUS[active.status] || STATUS.queued)}>
            {active.status || "queued"}
          </span>
        )}

        <Link
          to="/pipeline-catalog"
          className="xa-gold ml-auto inline-flex items-center gap-1.5 rounded-lg border border-black px-3 py-2 text-[11px] font-bold"
        >
          <Plus className="h-3.5 w-3.5" /> Start a build
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-12 text-sm text-black/45">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading the pipeline…
        </div>
      ) : !active ? (
        <div className="rounded-xl border border-black/10 bg-white px-4 py-14 text-center">
          <p className="text-sm text-black/45">Nothing in the pipeline yet.</p>
          <Link to="/pipeline-catalog" className="xa-gold mt-3 inline-flex items-center gap-2 rounded-lg border border-black px-4 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> Start a build
          </Link>
        </div>
      ) : (
        <section className="rounded-xl border border-black/10 bg-white p-3 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">
            <span>Onboarding</span>
            <span>{pct}%</span>
            <span>Signed contract</span>
          </div>

          <HorizontalPipeline steps={steps} currentKey={currentKey} complete={active.status === "complete"} />

          {builds.length > 1 && (
            <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-black/[0.06] pt-2.5">
              {builds.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveId(b.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition-colors",
                    b.id === active.id
                      ? "border-black bg-black text-white"
                      : "border-black/10 text-black/50 hover:border-black/40 hover:text-black"
                  )}
                >
                  {b.business_name || "Untitled"}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <Link to="/auto-builder" className="inline-block text-[11px] font-medium text-black/45 transition-colors hover:text-black">
        Open the builder →
      </Link>
    </div>
  );
}