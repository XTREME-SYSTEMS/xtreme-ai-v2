import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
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

const label = (s) => String(s || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

// Onboarding → … → signed contract.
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
  const index = active?.status === "complete" ? steps.length : steps.findIndex((s) => s.key === currentKey);

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-16 pt-1">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight text-black">
            {active ? active.business_name || "Untitled build" : "Pipeline"}
          </h1>
          {active && (
            <p className="mt-1 text-[12px] text-black/45">
              Step {Math.min(index + 1, steps.length)} of {steps.length}
              {steps[index] ? ` · ${steps[index].label}` : ""} · {label(active.status)}
            </p>
          )}
        </div>
        <Link
          to="/pipeline-catalog"
          className="rounded-lg bg-black px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-black/80"
        >
          Start a build
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-14 text-sm text-black/40">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : !active ? (
        <p className="py-14 text-center text-sm text-black/40">Nothing in the pipeline yet.</p>
      ) : (
        <div className="space-y-6">
          <HorizontalPipeline steps={steps} currentKey={currentKey} complete={active.status === "complete"} />

          {builds.length > 1 && (
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {builds.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveId(b.id)}
                  className={cn(
                    "text-[11.5px] transition-colors",
                    b.id === active.id ? "font-semibold text-black" : "text-black/35 hover:text-black"
                  )}
                >
                  {b.business_name || "Untitled"}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}