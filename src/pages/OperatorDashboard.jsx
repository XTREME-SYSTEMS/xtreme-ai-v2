import { BuildPipelinePanel } from "@/components/operator/BuildPipelinePanel";

export default function OperatorDashboard() {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-24">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">Auto Builder</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-[26px]">{today}</h1>
      </div>
      <BuildPipelinePanel />
    </div>
  );
}