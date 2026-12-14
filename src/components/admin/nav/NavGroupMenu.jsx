import { NavLink, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// One workflow button in the dark sidebar. Its pages open in a dark dropdown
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
              ? "bg-amber-400/10 text-amber-400"
              : "text-[#b8b8b8] hover:bg-[#141414] hover:text-[#f5f5f5]"
          )}
        >
          <span
            className={cn(
              "absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-amber-400 transition-opacity",
              isActive ? "opacity-100" : "opacity-0"
            )}
          />
          <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-amber-400" : "text-[#7a7a7a] group-hover:text-[#d8d8d8]")} />
          <span className="truncate">{group.label}</span>
          <ChevronRight className="ml-auto h-3.5 w-3.5 shrink-0 text-[#5f5f5f]" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={10}
        collisionPadding={12}
        className="max-h-[78vh] w-60 overflow-y-auto rounded-xl border-[#242424] bg-[#0d0d0d] p-2 text-[#ededed] shadow-2xl"
      >
        {group.sections.map((section, sectionIndex) => (
          <div key={section.title}>
            {sectionIndex > 0 && <div className="my-1.5 h-px bg-[#1f1f1f]" />}
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5f5f5f]">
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
                        ? "bg-amber-400/10 font-semibold text-amber-400"
                        : "text-[#c9c9c9] hover:bg-[#181818] hover:text-[#f5f5f5]"
                    )}
                  >
                    <ItemIcon className={cn("h-3.5 w-3.5 shrink-0", active ? "text-amber-400" : "text-[#7a7a7a]")} />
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