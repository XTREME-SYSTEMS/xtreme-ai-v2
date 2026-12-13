import { NavLink, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// One grouped navigation button. The button stays in the sidebar; the pages
// for that job open in a dropdown beside it, grouped under short headings.
export default function NavGroupMenu({ group, onNavigate }) {
  const location = useLocation();
  const Icon = group.icon;

  const allItems = group.sections.flatMap((section) => section.items);
  const isActive = allItems.some((item) => location.pathname === item.to);
  const showSectionTitles = group.sections.length > 1;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
            isActive
              ? "bg-amber-400/20 font-semibold text-foreground"
              : "text-foreground hover:bg-muted"
          )}
        >
          <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-foreground" : "text-muted-foreground")} />
          <span className="truncate">{group.label}</span>
          <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={10}
        collisionPadding={12}
        className="max-h-[75vh] w-64 overflow-y-auto"
      >
        {group.sections.map((section, sectionIndex) => (
          <div key={section.title}>
            {sectionIndex > 0 && <DropdownMenuSeparator />}
            {showSectionTitles && (
              <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </DropdownMenuLabel>
            )}
            {section.items.map((item) => {
              const ItemIcon = item.icon;
              const active = location.pathname === item.to;
              return (
                <DropdownMenuItem key={item.to} asChild>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
                      active ? "bg-amber-400/20 font-semibold text-foreground" : "text-foreground"
                    )}
                  >
                    <ItemIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                </DropdownMenuItem>
              );
            })}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}