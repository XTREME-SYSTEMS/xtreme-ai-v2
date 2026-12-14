import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Factory, ArrowRight, Plus } from "lucide-react";
import { StageRail } from "@/components/operator/StageRail";
import { PORTAL_STEPS, getProductStepKeys } from "@/lib/portalSteps";
import { getProductTypePipeline } from "@/lib/buildProductTypes";
import { cn } from "@/lib/utils";

// AutoBuild.current_step → portal step key, so the rail can place the build.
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
  review: "your-designs",
  enhancements: "enhancements",
  signatures: "signatures",
  approvals: "approvals",
  architecture: "system-architecture",
  data_model: "data-model",
  ui_system: "ui-system",
  codegen: "codegen",
  deploy: "deploy",
  system_review: "system-review",
  complete: "launch",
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

const stepsFor = (build) => {
  const keys = getProductStepKeys(getProductTypePipeline(build.product_type));
  return keys.map((key) => ({
    key,
    label: PORTAL_STEPS[key]?.label || label(key),
  }));
};

export function BuildPipelinePanel() {
  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await base44.entities.AutoBuild.list({ sort: "-created_date", limit: 12 }).catch(() => []);
      if (alive) {
        setBuilds(asItems(res));
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const running = builds.filter((b) => b.status === "running").length;
  const done = builds.filter((b) => b.status === "complete").length;

  return (
    <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
      <header className="flex flex-wrap items-center gap-2 border-b border-black/10 px-4 py-3">
        <Factory className="h-4 w-4 text-black/45" />
        <h2 className="text-sm font-bold text-black">Auto builder pipeline</h2>
        <span className="rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[10px] font-bold text-black/55">
          {builds.length}
        </span>
        <span className="rounded-md border border-amber-500/40 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
          {running} Running
        </span>
        <span className="rounded-md border border-emerald-500/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          {done} Shipped
        </span>
        <Link
          to="/pipeline-catalog"
          className="xa-gold ml-auto inline-flex items-center gap-1.5 rounded-lg border border-black px-3 py-1.5 text-[11px] font-bold"
        >
          <Plus className="h-3.5 w-3.5" /> Start a build
        </Link>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 px-4 py-12 text-sm text-black/45">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading the pipeline…
        </div>
      ) : builds.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="text-sm text-black/45">Nothing in the pipeline yet.</p>
          <Link
            to="/pipeline-catalog"
            className="xa-gold mt-3 inline-flex items-center gap-2 rounded-lg border border-black px-4 py-2 text-sm font-bold"
          >
            <Plus className="h-4 w-4" /> Start a build
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-black/[0.06]">
          {builds.map((build) => {
            const steps = stepsFor(build);
            const currentKey = STEP_MAP[build.current_step] || null;
            const idx = steps.findIndex((s) => s.key === currentKey);
            const pct = build.status === "complete" ? 100 : Math.round(((idx + 1) / steps.length) * 100);

            return (
              <Link key={build.id} to="/auto-builder" className="block px-4 py-3.5 transition-colors hover:bg-black/[0.02]">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13.5px] font-bold text-black">{build.business_name || "Untitled build"}</p>
                  <span className="rounded border border-black/10 bg-black/[0.03] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black/45">
                    {label(build.product_type || "marketing_site")}
                  </span>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide", STATUS[build.status] || STATUS.queued)}>
                    {build.status || "queued"}
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 text-[11px] font-medium text-black/45">
                    {pct}% <ArrowRight className="h-3 w-3" />
                  </span>
                </div>

                <div className="mt-2.5">
                  <StageRail steps={steps} currentKey={currentKey} />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="border-t border-black/10 px-4 py-2.5">
        <Link to="/auto-builder" className="text-[11px] font-medium text-black/45 transition-colors hover:text-black">
          Open the builder →
        </Link>
      </div>
    </section>
  );
}