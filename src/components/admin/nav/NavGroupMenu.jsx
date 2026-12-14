import { NavLink, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// One workflow button in the sidebar. Its pages open in a white dropdown
// beside it, grouped under short headings. Items are plain links inside the
// menu so their styling never fights the menu's own item defaults.
export default function NavGroupMenu({ group, onNavigate }) {
  const location = useLocation();
  const Icon = group.icon;

  const allItems = group.sections.flatMap((section) => section.items);
  const isActive = allItems.some((item) => location.pathname === item.to);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
            isActive
              ? "bg-amber-400/20 font-semibold text-black"
              : "text-black/65 hover:bg-black/[0.04] hover:text-black"
          )}
        >
          <span
            className={cn(
              "absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-amber-400 transition-opacity",
              isActive ? "opacity-100" : "opacity-0"
            )}
          />
          <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-black" : "text-black/40 group-hover:text-black")} />
          <span className="truncate">{group.label}</span>
          <ChevronRight className="ml-auto h-3.5 w-3.5 shrink-0 text-black/25" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={10}
        collisionPadding={12}
        className="max-h-[78vh] w-60 overflow-y-auto rounded-xl border-black/15 bg-white p-2 text-black shadow-xl"
      >
        {group.sections.map((section, sectionIndex) => (
          <div key={section.title}>
            {sectionIndex > 0 && <div className="my-1.5 h-px bg-black/10" />}
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const ItemIcon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                      active
                        ? "bg-amber-400/20 font-semibold text-black"
                        : "text-black/70 hover:bg-black/[0.04] hover:text-black"
                    )}
                  >
                    <ItemIcon className={cn("h-3.5 w-3.5 shrink-0", active ? "text-black" : "text-black/40")} />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}