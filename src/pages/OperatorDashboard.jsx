import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { TaskListPanel } from "@/components/operator/TaskListPanel";
import { AgentsPanel } from "@/components/operator/AgentsPanel";
import { BuildPipelinePanel } from "@/components/operator/BuildPipelinePanel";
import { Loader2 } from "lucide-react";

const asItems = (res) => (Array.isArray(res) ? res : res?.items || []);

const formatDue = (due) => {
  if (!due) return "No date";
  const d = new Date(`${due}T12:00:00`);
  if (Number.isNaN(d.getTime())) return due;
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  return isToday
    ? "Today"
    : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
};

export default function OperatorDashboard() {
  const [tasks, setTasks] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [taskRes, agentRes] = await Promise.all([
          base44.entities.OperatorTask.list({ sort: "-created_date", limit: 40 }).catch(() => []),
          base44.entities.AgentRoster.list({ sort: "order", limit: 40 }).catch(() => []),
        ]);
        let roster = asItems(agentRes);
        if (roster.length === 0) {
          await base44.functions.invoke("seedOperatorSystem", {}).catch(() => null);
          roster = asItems(await base44.entities.AgentRoster.list({ sort: "order", limit: 40 }).catch(() => []));
        }
        if (!alive) return;
        setAgents(roster);
        setTasks(asItems(taskRes));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const addTask = async (title, due) => {
    if (!title.trim()) return;
    const created = await base44.entities.OperatorTask.create({
      title: title.trim(),
      due_date: due || undefined,
      due_at: formatDue(due),
      source: "operator",
    });
    setTasks((prev) => [created, ...prev]);
  };

  const toggleTask = async (task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)));
    await base44.entities.OperatorTask.update(task.id, { done: !task.done });
  };

  const deleteTask = async (task) => {
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    await base44.entities.OperatorTask.delete(task.id);
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const certified = agents.filter((a) => a.certified).length;

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-24">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">XPS Operator</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-[26px]">{today}</h1>
      </div>

      <BuildPipelinePanel />

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-10 text-sm text-black/45">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your desk…
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-2">
          <TaskListPanel
            tasks={tasks}
            onAdd={addTask}
            onToggle={(id) => {
              const task = tasks.find((t) => t.id === id);
              if (task) toggleTask(task);
            }}
            onDelete={(id) => {
              const task = tasks.find((t) => t.id === id);
              if (task) deleteTask(task);
            }}
          />
          <AgentsPanel agents={agents} certified={certified} total={agents.length} compact />
        </div>
      )}
    </div>
  );
}