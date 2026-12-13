import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";
import { Globe, Eye, LogOut, Menu, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { LOGO_ICON } from "@/lib/brandAssets";
import { hasAccessToPage } from "@/lib/accessCapabilities";
import BrandLoader from "@/components/BrandLoader";
import { usePreview } from "@/lib/PreviewContext";
import ClientLayout from "@/components/client/ClientLayout";
import PreviewAsClientModal from "@/components/admin/PreviewAsClientModal";
import ThemeToggle from "@/components/ThemeToggle";
import { useAutoBuild } from "@/lib/AutoBuildContext";
import { PRIMARY_NAV, NAV_GROUPS } from "@/lib/adminNav";
import NavGroupMenu from "@/components/admin/nav/NavGroupMenu";

// Client portal navigation lives in ClientLayout; this admin sidebar is the
// only nav used by the admin/employee shell. Day-to-day surfaces are listed
// up front; every other page lives in one grouped dropdown.
export default function Layout() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const navigate = useNavigate();

  const { previewAsClient, clearPreview } = usePreview();
  const autoBuild = useAutoBuild();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const logout = async () => {
    clearPreview();
    await base44.auth.logout();
    navigate("/login");
  };

  if (user === null) {
    return <BrandLoader />;
  }
  const isAdmin = user?.role === "admin";
  const isEmployee = user?.role === "employee";
  const userCaps = user?.access_capabilities || [];
  const hasFullAccess = isAdmin || !userCaps.length || userCaps.includes("all");
  const filterNav = (items) => hasFullAccess ? items : items.filter((item) => !item.to || hasAccessToPage(userCaps, item.to));

  // AutoBuild mode: render the client portal shell so the admin walks the
  // same guided timeline + StepCoach as a real client.
  if (isAdmin && autoBuild.isActive) return <ClientLayout user={user} />;
  if ((!isAdmin && !isEmployee) || previewAsClient) return <ClientLayout user={user} />;

  const primaryItems = filterNav(PRIMARY_NAV);
  const navGroups = NAV_GROUPS
    .map((group) => ({
      ...group,
      sections: group.sections
        .map((section) => ({ ...section, items: filterNav(section.items) }))
        .filter((section) => section.items.length > 0),
    }))
    .filter((group) => group.sections.length > 0);

  const closeSidebar = () => setOpen(false);

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 transform border-r border-border bg-background transition-transform md:static md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-14 items-center gap-2 border-b border-border px-4">
          <Image
            src={LOGO_ICON}
            alt="Xtreme AI"
            className="h-10 w-10"
            fittingType="fit"
          />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-foreground">Xtreme AI</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{isAdmin ? "Growth Factory" : "Business Generator"}</div>
          </div>
          <button onClick={closeSidebar} className="ml-auto text-muted-foreground hover:text-foreground md:hidden"><X className="h-5 w-5" /></button>
        </div>

        <nav className="h-[calc(100vh-3.5rem)] space-y-0.5 overflow-y-auto px-2 py-3">
          {/* Day-to-day surfaces */}
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) => cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  isActive ? "bg-amber-400/20 font-semibold text-foreground" : "text-foreground hover:bg-muted"
                )}
              >
                {({ isActive }) => (
                  <>
                    <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-foreground" : "text-muted-foreground")} />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Grouped modules */}
          <div className="mt-5 mb-1.5 flex items-center gap-2 px-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Modules</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {navGroups.map((group) => (
            <NavGroupMenu key={group.key} group={group} onNavigate={closeSidebar} />
          ))}
        </nav>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/70 md:hidden" onClick={closeSidebar} />}

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-amber-400/40 bg-white px-3 sm:px-4">
          <button onClick={() => setOpen(true)} className="text-black/50 hover:text-black md:hidden"><Menu className="h-5 w-5" /></button>
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="whitespace-nowrap rounded-md border border-amber-400 bg-amber-400 px-2 py-1 font-mono font-semibold text-black">
              {isAdmin ? "XTREME AI PIPELINE" : "BUSINESS GENERATOR"}
            </span>
            <span className="hidden truncate text-black/50 xl:inline">
              {isAdmin ? "Autonomous growth factory · AI-driven pipeline" : "AI-powered business generation workflow"}
            </span>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="hidden truncate text-xs text-black/60 lg:inline">{user?.email || ""}</span>
            <a href="/?view=site" target="_blank" rel="noopener noreferrer" title="View Public Site" className="flex items-center gap-1.5 rounded-lg border border-amber-400 px-2 py-1.5 text-xs font-medium text-black hover:bg-amber-400/10">
              <Globe className="h-3.5 w-3.5" /><span className="hidden lg:inline">View Public Site</span>
            </a>
            <button onClick={() => setShowPreviewModal(true)} title="Preview as Client" className="flex items-center gap-1.5 rounded-lg border border-amber-400 px-2 py-1.5 text-xs font-medium text-black hover:bg-amber-400/10">
              <Eye className="h-3.5 w-3.5" /><span className="hidden lg:inline">Preview as Client</span>
            </button>
            <ThemeToggle className="flex items-center gap-1.5 rounded-lg border border-amber-400 px-2 py-1.5 text-xs font-medium text-black hover:bg-amber-400/10" />
            <button onClick={logout} title="Sign out" className="flex items-center gap-1.5 rounded-lg border border-amber-400 px-2 py-1.5 text-xs font-medium text-black hover:bg-amber-400/10">
              <LogOut className="h-3.5 w-3.5" /><span className="hidden lg:inline">Sign out</span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      {showPreviewModal && <PreviewAsClientModal onClose={() => setShowPreviewModal(false)} />}
    </div>
  );
}