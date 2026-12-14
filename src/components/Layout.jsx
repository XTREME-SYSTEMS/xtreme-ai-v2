import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { LOGO_ICON } from "@/lib/brandAssets";
import { hasAccessToPage } from "@/lib/accessCapabilities";
import BrandLoader from "@/components/BrandLoader";
import { usePreview } from "@/lib/PreviewContext";
import ClientLayout from "@/components/client/ClientLayout";
import PreviewAsClientModal from "@/components/admin/PreviewAsClientModal";
import AdminHeader from "@/components/admin/AdminHeader";
import { useAutoBuild } from "@/lib/AutoBuildContext";
import { PRIMARY_NAV, NAV_GROUPS } from "@/lib/adminNav";
import NavGroupMenu from "@/components/admin/nav/NavGroupMenu";

// Admin shell: a fixed dark sidebar holding the whole workflow as seven
// buttons (Overview + Leads / Build / Grow / Sell / Agents / System), and a
// dark canvas. The `dark` class on the root scopes dark tokens to the admin
// area only, so the public site keeps its own theme.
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

  // The admin is a dark experience. Apply `dark` at the root while it is
  // mounted so portalled dialogs and menus inherit the same tokens, then
  // restore whatever the public site had on the way out. The timeout lets the
  // theme provider finish its own mount pass first.
  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains("dark");
    const id = setTimeout(() => root.classList.add("dark"), 0);
    return () => {
      clearTimeout(id);
      if (!hadDark) root.classList.remove("dark");
    };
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
  const initial = (user?.full_name || user?.email || "A").charAt(0).toUpperCase();

  return (
    <div className="dark flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-64 transform flex-col border-r border-[#1a1a1a] bg-[#070707] transition-transform md:static md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[#1a1a1a] px-4">
          <Image src={LOGO_ICON} alt="Xtreme AI" fittingType="fit" className="h-8 w-8" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-extrabold tracking-tight text-[#f5f5f5]">Xtreme AI</div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-400/80">
              {isAdmin ? "Growth Factory" : "Business Generator"}
            </div>
          </div>
          <button onClick={closeSidebar} aria-label="Close menu" className="ml-auto text-[#7a7a7a] hover:text-[#f5f5f5] md:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5f5f5f]">Overview</p>
          <div className="space-y-0.5">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) => cn(
                    "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-amber-400/10 text-amber-400"
                      : "text-[#b8b8b8] hover:bg-[#141414] hover:text-[#f5f5f5]"
                  )}
                >
                  {({ isActive }) => (
                    <>
                      <span className={cn(
                        "absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-amber-400 transition-opacity",
                        isActive ? "opacity-100" : "opacity-0"
                      )} />
                      <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-amber-400" : "text-[#7a7a7a] group-hover:text-[#d8d8d8]")} />
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>

          <p className="px-2 pb-1.5 pt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5f5f5f]">Workflow</p>
          <div className="space-y-0.5">
            {navGroups.map((group) => (
              <NavGroupMenu key={group.key} group={group} onNavigate={closeSidebar} />
            ))}
          </div>
        </nav>

        <div className="shrink-0 border-t border-[#1a1a1a] p-3">
          <div className="flex items-center gap-2.5 rounded-lg bg-[#101010] px-2.5 py-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[11px] font-bold text-black">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-[#ededed]">{user?.full_name || "Operator"}</p>
              <p className="truncate text-[10px] text-[#7a7a7a]">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/70 md:hidden" onClick={closeSidebar} />}

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader
          user={user}
          isAdmin={isAdmin}
          onMenuClick={() => setOpen(true)}
          onLogout={logout}
          onPreviewAsClient={() => setShowPreviewModal(true)}
        />
        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      {showPreviewModal && <PreviewAsClientModal onClose={() => setShowPreviewModal(false)} />}
    </div>
  );
}