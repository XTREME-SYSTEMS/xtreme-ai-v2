import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Factory, ArrowRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const MARKETING_STEPS = ["profile", "vision", "strategy", "names", "content", "logo", "brand", "website", "social", "video", "review", "complete"];
const SYSTEM_STEPS = ["profile", "vision", "strategy", "architecture", "data_model", "ui_system", "codegen", "deploy", "system_review", "complete"];

const STATUS = {
  queued: "border-black/15 bg-black/[0.03] text-black/50",
  running: "border-amber-500/40 bg-amber-50 text-amber-800",
  paused: "border-yellow-500/40 bg-yellow-50 text-yellow-800",
  complete: "border-emerald-500/30 bg-emerald-50 text-emerald-700",
  failed: "border-red-500/30 bg-red-50 text-red-700",
};

const label = (s) => String(s || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

export function BuildPipelinePanel() {
  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await base44.entities.AutoBuild.list({ sort: "-created_date", limit: 8 }).catch(() => []);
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
        <h2 className="text-sm font-bold text-black">Build pipeline</h2>
        <span className="rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[10px] font-bold text-black/55">
          {builds.length}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="rounded-md border border-amber-500/40 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
            {running} Running
          </span>
          <span className="rounded-md border border-emerald-500/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
            {done} Shipped
          </span>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 px-4 py-10 text-sm text-black/45">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading the pipeline…
        </div>
      ) : builds.length === 0 ? (
        <div className="px-4 py-10 text-center">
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
            const steps = ["web_app", "ecommerce", "platform"].includes(build.product_type) ? SYSTEM_STEPS : MARKETING_STEPS;
            const idx = Math.max(0, steps.indexOf(build.current_step));
            const pct = Math.round(((idx + 1) / steps.length) * 100);
            return (
              <Link
                key={build.id}
                to="/auto-builder"
                className="block px-4 py-3 transition-colors hover:bg-black/[0.02]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-semibold text-black">{build.business_name || "Untitled build"}</p>
                  <span className="rounded border border-black/10 bg-black/[0.03] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black/45">
                    {label(build.product_type || "marketing_site")}
                  </span>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide", STATUS[build.status] || STATUS.queued)}>
                    {build.status || "queued"}
                  </span>
                  <span className="ml-auto flex items-center gap-1 text-[11px] text-black/40">
                    {label(build.current_step)} <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
                    <div className="xa-gold h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-9 text-right text-[10px] font-bold text-black/40">{pct}%</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-black/10 px-4 py-2.5">
        <Link to="/pipeline-catalog" className="text-[11px] font-medium text-black/45 transition-colors hover:text-black">
          Start a new build →
        </Link>
        <Link to="/auto-builder" className="text-[11px] font-medium text-black/45 transition-colors hover:text-black">
          Open the builder
        </Link>
      </div>
    </section>
  );
}