import { Link } from "react-router-dom";
import { Globe, Eye, LogOut, Menu } from "lucide-react";
import { Image } from "@/components/ui/image";
import { LOGO_ICON } from "@/lib/brandAssets";

// Slim top bar for the admin shell. The sidebar carries the workflow, so the
// header holds only brand and account actions — no duplicated navigation.
// Colours are fixed dark so the chrome reads the same in every theme.

const actionClass =
  "flex items-center gap-1.5 rounded-lg border border-[#242424] bg-[#0f0f0f] px-2.5 py-2 text-xs font-medium text-[#d8d8d8] transition-colors hover:border-amber-400 hover:text-amber-400";

export default function AdminHeader({ user, isAdmin, onMenuClick, onLogout, onPreviewAsClient }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-[#1a1a1a] bg-[#070707] px-3 sm:px-5">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="mr-1 text-[#bdbdbd] transition-colors hover:text-amber-400 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Link to="/autonomous-system" className="flex shrink-0 items-center gap-2.5">
        <Image src={LOGO_ICON} alt="Xtreme AI" fittingType="fit" className="h-7 w-7" />
        <span className="leading-none">
          <span className="block text-[13px] font-extrabold tracking-tight text-[#f5f5f5]">Xtreme AI</span>
          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8f8f8f]">
            {isAdmin ? "Growth Factory" : "Business Generator"}
          </span>
        </span>
      </Link>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="mr-1 hidden max-w-[180px] truncate text-xs text-[#7a7a7a] xl:inline">{user?.email || ""}</span>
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