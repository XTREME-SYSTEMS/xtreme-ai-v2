import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useEffect, useState } from "react";
import { X, ChevronRight } from "lucide-react";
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

const DOT = {
  leads: "bg-emerald-500",
  build: "bg-amber-400",
  grow: "bg-blue-500",
  sell: "bg-orange-500",
  agents: "bg-violet-500",
  system: "bg-rose-500",
};

// Operator shell: compact dark workflow rail (numbered, as in the XPS Operator
// reference) beside a white working canvas. Gold marks the active item.
export default function Layout() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const { previewAsClient, clearPreview } = usePreview();
  const autoBuild = useAutoBuild();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Open the workflow group that owns the current page.
  useEffect(() => {
    const owner = NAV_GROUPS.find((g) =>
      g.sections.some((s) => s.items.some((i) => i.to === location.pathname))
    );
    if (owner) setExpanded(owner.key);
  }, [location.pathname]);

  const logout = async () => {
    clearPreview();
    await base44.auth.logout();
    navigate("/login");
  };

  if (user === null) return <BrandLoader />;

  const isAdmin = user?.role === "admin";
  const isEmployee = user?.role === "employee";
  const userCaps = user?.access_capabilities || [];
  const hasFullAccess = isAdmin || !userCaps.length || userCaps.includes("all");
  const filterNav = (items) => (hasFullAccess ? items : items.filter((i) => !i.to || hasAccessToPage(userCaps, i.to)));

  if (isAdmin && autoBuild.isActive) return <ClientLayout user={user} />;
  if ((!isAdmin && !isEmployee) || previewAsClient) return <ClientLayout user={user} />;

  const primaryItems = filterNav(PRIMARY_NAV);
  const groups = NAV_GROUPS.map((g) => ({
    ...g,
    sections: g.sections
      .map((s) => ({ ...s, items: filterNav(s.items) }))
      .filter((s) => s.items.length > 0),
  })).filter((g) => g.sections.length > 0);

  const closeSidebar = () => setOpen(false);
  const initial = (user?.full_name || user?.email || "A").charAt(0).toUpperCase();

  return (
    <div className="flex h-screen bg-white text-black">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[262px] transform flex-col border-r border-black/40 bg-[#0b0b0c] transition-transform md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-2 px-4 pb-3 pt-4">
          <Image src={LOGO_ICON} alt="Xtreme AI" fittingType="fit" className="h-8 w-8 shrink-0" />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13px] font-extrabold tracking-tight text-white">XPS Operator</div>
            <div className="text-[8px] font-semibold uppercase tracking-[0.16em] text-white/35">Intelligence for growth</div>
          </div>
          <button onClick={closeSidebar} aria-label="Close menu" className="text-white/40 hover:text-white md:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 pb-4">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  cn(
                    "mb-1.5 flex items-center gap-2.5 rounded-full px-3.5 py-3 text-[15px] font-semibold transition-colors",
                    isActive ? "xa-gold text-black" : "text-white/75 hover:bg-white/10 hover:text-white"
                  )
                }
              >
                <Icon className="h-[19px] w-[19px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          <div className="mt-2 space-y-0.5">
            {groups.map((group, gi) => {
              const isOpen = expanded === group.key;
              const ownsActive = group.sections.some((s) => s.items.some((i) => i.to === location.pathname));
              return (
                <div key={group.key}>
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : group.key)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-3 py-3 text-left text-[15px] transition-colors",
                      ownsActive ? "text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white/10 text-[10px] font-bold text-white/70">
                      {gi + 1}
                    </span>
                    <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT[group.key] || "bg-white/40")} />
                    <span className="flex-1 truncate font-medium">{group.label}</span>
                    <ChevronRight className={cn("h-3 w-3 shrink-0 text-white/30 transition-transform", isOpen && "rotate-90")} />
                  </button>

                  {isOpen && (
                    <div className="mb-1 ml-[26px] space-y-0.5 border-l border-white/10 pl-2">
                      {group.sections.map((section) => (
                        <div key={section.title} className="pb-1">
                          <p className="px-1.5 pb-1 pt-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/30">
                            {section.title}
                          </p>
                          {section.items.map((item) => (
                            <NavLink
                              key={item.to}
                              to={item.to}
                              onClick={closeSidebar}
                              className={({ isActive }) =>
                                cn(
                                  "block truncate rounded px-2.5 py-[7px] text-[13px] transition-colors",
                                  isActive ? "xa-gold font-semibold text-black" : "text-white/55 hover:bg-white/5 hover:text-white"
                                )
                              }
                            >
                              {item.label}
                            </NavLink>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="shrink-0 border-t border-white/10 p-2.5">
          <Link to="/voice-console" onClick={closeSidebar} className="flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-white/5">
            <span className="xa-gold flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-black">
              {initial}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11.5px] font-medium text-white">{user?.full_name || "Operator"}</span>
              <span className="block truncate text-[9.5px] text-white/35">Voice console →</span>
            </span>
          </Link>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={closeSidebar} />}

      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader
          user={user}
          isAdmin={isAdmin}
          onMenuClick={() => setOpen(true)}
          onLogout={logout}
          onPreviewAsClient={() => setShowPreviewModal(true)}
        />
        <main className="flex-1 overflow-y-auto bg-white p-3 sm:p-5">
          <Outlet />
        </main>
      </div>

      <Link
        to="/voice-console"
        className="xa-gold fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full border border-black px-4 py-3 text-sm font-bold shadow-lg md:hidden"
      >
        ✦ Agent
      </Link>

      {showPreviewModal && <PreviewAsClientModal onClose={() => setShowPreviewModal(false)} />}
    </div>
  );
}