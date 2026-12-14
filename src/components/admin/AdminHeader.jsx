import { Link } from "react-router-dom";
import { Globe, Eye, LogOut, Menu } from "lucide-react";
import { Image } from "@/components/ui/image";
import { LOGO_ICON } from "@/lib/brandAssets";

// Slim top bar for the admin shell. The sidebar carries the workflow, so the
// header holds only brand and account actions. White surface, black type,
// thin black rules, metallic gold on hover.

const actionClass =
  "flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-2.5 py-2 text-xs font-medium text-black transition-colors hover:border-black hover:bg-amber-400/20";

export default function AdminHeader({ user, isAdmin, onMenuClick, onLogout, onPreviewAsClient }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-black/10 bg-white px-3 sm:px-5">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="mr-1 text-black/60 transition-colors hover:text-black md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Link to="/autonomous-system" className="flex shrink-0 items-center gap-2.5">
        <Image src={LOGO_ICON} alt="Xtreme AI" fittingType="fit" className="h-7 w-7" />
        <span className="leading-none">
          <span className="block text-[13px] font-extrabold tracking-tight text-black">Xtreme AI</span>
          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.18em] text-black/45">
            {isAdmin ? "Growth Factory" : "Business Generator"}
          </span>
        </span>
      </Link>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="mr-1 hidden max-w-[180px] truncate text-xs text-black/40 xl:inline">{user?.email || ""}</span>
        <a href="/?view=site" target="_blank" rel="noopener noreferrer" title="View public site" className={actionClass}>
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">View Site</span>
        </a>
        <button onClick={onPreviewAsClient} title="Preview as client" className={actionClass}>
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Preview</span>
        </button>
        <button onClick={onLogout} title="Sign out" className={actionClass}>
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}