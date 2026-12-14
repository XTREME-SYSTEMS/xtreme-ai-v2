import { Link } from "react-router-dom";
import { Globe, Eye, LogOut, Menu, Mic } from "lucide-react";
import { Image } from "@/components/ui/image";
import { LOGO_ICON } from "@/lib/brandAssets";

// White top bar: brand, a gold Talk action for hands-free operation, and
// account actions. The dark rail to the left carries the workflow.
const actionClass =
  "flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-2.5 py-2 text-xs font-medium text-black transition-colors hover:border-black hover:bg-amber-400/20";

export default function AdminHeader({ user, isAdmin, onMenuClick, onLogout, onPreviewAsClient }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-black/10 bg-white px-3 sm:px-5">
      <button onClick={onMenuClick} aria-label="Open menu" className="mr-1 text-black/60 hover:text-black md:hidden">
        <Menu className="h-5 w-5" />
      </button>

      <Link to="/operator" className="flex shrink-0 items-center gap-2">
        <Image src={LOGO_ICON} alt="Xtreme AI" fittingType="fit" className="h-6 w-6 md:hidden" />
        <span className="leading-none">
          <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-black">XPS Operator</span>
          <span className="mt-0.5 hidden text-[8.5px] font-semibold uppercase tracking-[0.18em] text-black/40 sm:block">
            {isAdmin ? "Intelligence for growth" : "Business generator"}
          </span>
        </span>
      </Link>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="mr-1 hidden max-w-[170px] truncate text-xs text-black/35 xl:inline">{user?.email || ""}</span>
        <Link to="/voice-console" className="xa-gold flex items-center gap-1.5 rounded-full border border-black px-3.5 py-2 text-xs font-bold">
          <Mic className="h-3.5 w-3.5" />
          Talk
        </Link>
        <a href="/?view=site" target="_blank" rel="noopener noreferrer" title="View public site" className={actionClass}>
          <Globe className="h-3.5 w-3.5" />
        </a>
        <button onClick={onPreviewAsClient} title="Preview as client" className={actionClass}>
          <Eye className="h-3.5 w-3.5" />
        </button>
        <button onClick={onLogout} title="Sign out" className={actionClass}>
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}