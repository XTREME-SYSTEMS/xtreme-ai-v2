import { useState } from "react";
import { Users, LayoutTemplate, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ContactList from "./ContactList";
import TemplateList from "./TemplateList";

// Left rail of the studio: your Google contacts and the block templates, both
// draggable onto the canvas.
export default function StudioSidePanel({ onClose }) {
  const [tab, setTab] = useState("contacts");

  const tabs = [
    { key: "contacts", label: "Contacts", icon: Users },
    { key: "templates", label: "Blocks", icon: LayoutTemplate },
  ];

  return (
    <div className="absolute inset-y-0 left-0 z-20 flex w-60 flex-col border-r border-white/10 bg-zinc-950/95 backdrop-blur">
      <div className="flex items-center gap-1 border-b border-white/10 p-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors",
                active ? "bg-amber-400/15 text-amber-300" : "text-white/45 hover:text-white/80"
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-white/40 hover:text-white"
          aria-label="Close panel"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {tab === "contacts" ? <ContactList /> : <TemplateList />}
    </div>
  );
}