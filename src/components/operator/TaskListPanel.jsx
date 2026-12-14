import { useState } from "react";
import { ListChecks, Calendar, Plus, Check, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Task list card — the operator's day, addable inline.
export function TaskListPanel({ tasks = [], onAdd, onToggle, onDelete }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");

  const submit = (e) => {
    e.preventDefault();
    onAdd(title, due);
    setTitle("");
    setDue("");
  };

  return (
    <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
      <header className="flex items-center gap-2 border-b border-black/10 px-4 py-3">
        <ListChecks className="h-4 w-4 text-black/45" />
        <h2 className="text-sm font-semibold text-black">Task list</h2>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
            <Calendar className="h-3 w-3" /> Calendar
          </span>
          <span className="rounded-md border border-black/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-black/60">
            {tasks.filter((t) => !t.done).length} Open
          </span>
        </div>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-2 border-b border-black/10 p-3 sm:flex-row sm:items-center">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task"
          className="min-w-0 flex-1 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-black placeholder-black/35 focus:border-black focus:outline-none"
        />
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="rounded-lg border border-black/10 bg-white px-2.5 py-2 text-xs text-black/70 focus:border-black focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="xa-gold flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black"
          >
            <Plus className="h-4 w-4 text-black" />
          </button>
        </div>
      </form>

      <ul className="divide-y divide-black/[0.06]">
        {tasks.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-black/40">No tasks yet.</li>
        )}
        {tasks.map((t) => (
          <li key={t.id} className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-black/[0.02]">
            <button
              type="button"
              onClick={() => onToggle(t.id)}
              aria-label={t.done ? "Mark open" : "Mark done"}
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                t.done ? "border-black bg-black" : "border-black/25 hover:border-black"
              )}
            >
              {t.done && <Check className="h-3 w-3 text-white" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className={cn("text-[13px] font-medium leading-snug", t.done ? "text-black/35 line-through" : "text-black")}>
                {t.title}
              </p>
              {t.due_at && <p className="mt-0.5 text-[11px] text-black/40">{t.due_at}</p>}
            </div>
            <button
              type="button"
              onClick={() => onDelete(t.id)}
              aria-label="Delete task"
              className="mt-0.5 text-black/20 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}