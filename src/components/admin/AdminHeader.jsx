import { Link, NavLink } from "react-router-dom";
import { Globe, Eye, LogOut, Menu, Bot, Radar, LayoutTemplate, Brain } from "lucide-react";
import { Image } from "@/components/ui/image";
import { LOGO_ICON } from "@/lib/brandAssets";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

// Top bar for the admin shell — a conventional site header: brand on the
// left, primary destinations in the middle, account actions on the right.
// Colours are fixed to the black/gold brand so it reads the same in light
// and dark mode (the app's light-mode CSS remaps bg-black / text-white).

const NAV = [
  { to: "/autonomous-system", label: "Overview", icon: Bot },
  { to: "/lead-engine", label: "Leads", icon: Radar },
  { to: "/build-studio", label: "Build Studio", icon: LayoutTemplate },
  { to: "/council-chamber", label: "Council", icon: Brain },
];

const actionClass =
  "flex items-center gap-1.5 rounded-lg border border-[#2a2a2a] px-2.5 py-2 text-xs font-medium text-[#e8e8e8] transition-colors hover:border-amber-400 hover:text-amber-400";

export default function AdminHeader({ user, isAdmin, onMenuClick, onLogout, onPreviewAsClient }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-[#1f1f1f] bg-[#050505] px-3 sm:px-5">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="mr-1 text-[#bdbdbd] transition-colors hover:text-amber-400 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Link to="/autonomous-system" className="flex shrink-0 items-center gap-2.5">
        <Image src={LOGO_ICON} alt="Xtreme AI" fittingType="fit" className="h-9 w-9" />
        <span className="leading-none">
          <span className="block text-[15px] font-extrabold tracking-tight text-[#f5f5f5]">Xtreme AI</span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8f8f8f]">
            {isAdmin ? "Growth Factory" : "Business Generator"}
          </span>
        </span>
      </Link>

      <nav className="ml-8 hidden items-center gap-1 lg:flex">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                isActive
                  ? "bg-amber-400/10 text-amber-400"
                  : "text-[#c9c9c9] hover:bg-[#141414] hover:text-[#f5f5f5]"
              )
            }
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="mr-1 hidden max-w-[180px] truncate text-xs text-[#8f8f8f] xl:inline">{user?.email || ""}</span>
        <a href="/?view=site" target="_blank" rel="noopener noreferrer" title="View public site" className={actionClass}>
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">View Site</span>
        </a>
        <button onClick={onPreviewAsClient} title="Preview as client" className={actionClass}>
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Preview</span>
        </button>
        <ThemeToggle className={actionClass} />
        <button onClick={onLogout} title="Sign out" className={actionClass}>
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}