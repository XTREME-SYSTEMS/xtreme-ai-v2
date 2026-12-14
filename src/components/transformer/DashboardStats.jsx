import { Layers, FileText, Trophy, Activity } from "lucide-react";

// Four KPI tiles across the top of the transformer dashboard.
export default function DashboardStats({ builds = [], docs = [], active }) {
  const tiles = [
    { label: "Builds", value: builds.length, icon: Layers },
    { label: "Documents", value: docs.length, icon: FileText },
    { label: "Benchmarks", value: active?.benchmarks?.length || 0, icon: Trophy },
    { label: "Status", value: active?.status || "idle", icon: Activity },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => {
        const Icon = t.icon;
        return (
          <div key={t.label} className="rounded-xl border border-black/10 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/40">{t.label}</span>
              <Icon className="h-3.5 w-3.5 text-black/30" />
            </div>
            <div className="mt-2 truncate text-xl font-bold capitalize tracking-tight text-black">{t.value}</div>
          </div>
        );
      })}
    </div>
  );
}