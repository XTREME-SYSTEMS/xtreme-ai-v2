import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { LogOut, ArrowLeft, Hammer, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import StudioWorkspace from "@/components/studio/StudioWorkspace";
import { Image } from "@/components/ui/image";
import { LOGO_ICON } from "@/lib/brandAssets";
import ThemeToggle from "@/components/ThemeToggle";
import { usePreview } from "@/lib/PreviewContext";
import { useAutoBuild } from "@/lib/AutoBuildContext";
import StepCoach from "@/components/client/StepCoach";
import ClientTimeline from "@/components/client/ClientTimeline";
import MobileBottomNav from "@/components/client/MobileBottomNav";
import ClientErrorBoundary from "@/components/client/ClientErrorBoundary";
import ClientWelcomeModal from "@/components/client/ClientWelcomeModal";

// Distraction-free client shell: no sidebar, no timeline, no manual nav.
// The only thing on screen is the current step's content plus the guided
// StepCoach flow that drives the user from one step to the next. Everything
// else (pipeline state, approvals, etc.) keeps working in the background.
export default function ClientLayout({ user }) {
  const navigate = useNavigate();
  const { setPreview, clearPreview } = usePreview();
  const autoBuild = useAutoBuild();
  const [studioOpen, setStudioOpen] = useState(false);

  const logout = async () => {
    clearPreview();
    autoBuild.clearActiveBuild();
    await base44.auth.logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen flex-col bg-black text-white">
      <header className="flex h-14 items-center gap-3 border-b border-white/10 bg-zinc-950 px-4">
        <Image src={LOGO_ICON} alt="Xtreme Builder" className="h-10 w-10" fittingType="fit" />
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">Xtreme Builder</div>
          <div className="text-[10px] uppercase tracking-wider text-white/45">
            {autoBuild.isActive ? "Auto Builder" : "Business Generator"}
          </div>
        </div>
        {autoBuild.isActive && (
          <button
            onClick={() => { autoBuild.clearActiveBuild(); navigate("/auto-builder"); }}
            className="ml-2 flex items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1.5 text-xs font-semibold text-white/70 transition-colors hover:border-white hover:text-white"
          >
            <Hammer className="h-3.5 w-3.5" /> Back to Queue
          </button>
        )}
        {user?.role === "admin" && !autoBuild.isActive && (
          <button
            onClick={() => { setPreview(false); navigate("/client-portal"); }}
            className="ml-2 flex items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1.5 text-xs font-semibold text-white/70 transition-colors hover:border-white hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Exit Preview
          </button>
        )}
        <button
          onClick={() => setStudioOpen((v) => !v)}
          className={cn(
            "ml-auto flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors",
            studioOpen
              ? "border-white bg-white text-black"
              : "border-white/20 text-white/70 hover:border-white hover:text-white"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{studioOpen ? "Hide studio" : "Build Studio"}</span>
        </button>
        <ThemeToggle className="flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-xs text-white/70 hover:bg-white/5" />
        <span className="hidden text-xs text-white/50 sm:inline">{user?.email || ""}</span>
        <button onClick={logout} className="flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-xs text-white/70 hover:bg-white/5">
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </header>

      <ClientTimeline />

      <main
        className={cn(
          "flex min-h-0 flex-1 flex-col",
          studioOpen ? "overflow-hidden" : "overflow-y-auto p-4 pb-24 sm:p-6 sm:pb-28"
        )}
      >
        {studioOpen ? (
          <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
            <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-24 sm:p-6 xl:pb-6">
              <ClientErrorBoundary>
                <Outlet />
              </ClientErrorBoundary>
            </div>
            <div className="h-[60vh] min-h-0 shrink-0 border-t border-white/10 p-2 xl:h-full xl:w-[560px] xl:border-l xl:border-t-0">
              <StudioWorkspace embedded buildId={autoBuild.activeBuildId} />
            </div>
          </div>
        ) : (
          <ClientErrorBoundary>
            <Outlet />
          </ClientErrorBoundary>
        )}
      </main>

      <StepCoach />

      {/* Mobile bottom nav — most important quick-access buttons (mobile only) */}
      <MobileBottomNav />

      <ClientWelcomeModal user={user} />
    </div>
  );
}