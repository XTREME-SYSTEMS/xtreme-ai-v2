import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Loader2, AlertCircle, PlayCircle, BookOpen } from "lucide-react";
import XtremeSidebar from "@/components/xtreme/XtremeSidebar";
import XtremeTopbar from "@/components/xtreme/XtremeTopbar";
import XtremeComposer from "@/components/xtreme/XtremeComposer";
import XtremePreview from "@/components/xtreme/XtremePreview";
import XtremeTimeline from "@/components/xtreme/XtremeTimeline";
import XtremeWorkspace from "@/components/xtreme/XtremeWorkspace";

const STAGE_ORDER = ["plan", "research", "build", "validate", "deploy"];

export default function XtremeBuilder() {
  const [projects, setProjects] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [runs, setRuns] = useState([]);
  const [mode, setMode] = useState("hybrid");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const project = projects.find((p) => p.id === activeId) || projects[0] || null;

  const loadProjects = async () => {
    const page = await base44.entities.XtremeProject.list({ sort: "-created_date", limit: 30 });
    const items = page.items || [];
    setProjects(items);
    return items;
  };

  const loadRuns = async (id) => {
    if (!id) return setRuns([]);
    const page = await base44.entities.XtremeRun.filter({ project_id: id }, { sort: "created_date", limit: 50 });
    setRuns(page.items || []);
  };

  useEffect(() => {
    (async () => {
      try {
        const items = await loadProjects();
        if (items.length) {
          setActiveId(items[0].id);
          setMode(items[0].mode || "hybrid");
          await loadRuns(items[0].id);
        }
      } catch (e) {
        setError(e?.message || "Could not load projects");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectProject = async (id) => {
    setActiveId(id);
    const p = projects.find((x) => x.id === id);
    if (p?.mode) setMode(p.mode);
    await loadRuns(id);
  };

  const runStage = async (projectId, stage) => {
    const res = await base44.functions.invoke("xbRunStage", { project_id: projectId, stage });
    if (res?.data?.error) throw new Error(res.data.error);
    return res.data.project;
  };

  const runSequence = async (projectId, stages) => {
    for (const stage of stages) {
      await runStage(projectId, stage);
      await loadRuns(projectId);
      const items = await loadProjects();
      const fresh = items.find((p) => p.id === projectId);
      if (fresh?.status === "blocked" || fresh?.status === "failed") break;
    }
  };

  const send = async (text) => {
    setBusy(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("xbCreateProject", { goal: text, mode });
      if (res?.data?.error) throw new Error(res.data.error);
      const created = res.data.project;
      await loadProjects();
      setActiveId(created.id);
      setRuns([]);

      if (mode === "autonomous") {
        await runSequence(created.id, STAGE_ORDER);
      } else if (mode === "hybrid") {
        await runSequence(created.id, ["plan"]);
      }
      await loadProjects();
      await loadRuns(created.id);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const runNext = async () => {
    if (!project) return;
    const done = new Set(runs.filter((r) => r.status === "complete").map((r) => r.stage));
    const next = STAGE_ORDER.find((s) => !done.has(s)) || "plan";
    setBusy(true);
    setError(null);
    try {
      await runStage(project.id, next);
      await loadProjects();
      await loadRuns(project.id);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Stage failed");
    } finally {
      setBusy(false);
    }
  };

  const togglePause = async () => {
    if (!project) return;
    const paused = project.status === "paused";
    await base44.entities.XtremeProject.update(project.id, {
      status: paused ? "building" : "paused",
    });
    await loadProjects();
  };

  const approve = async (decision) => {
    if (!project) return;
    await base44.entities.XtremeProject.update(project.id, {
      approval_status: decision,
      status: decision === "approved" ? "validating" : "blocked",
    });
    await loadProjects();
  };

  const deploy = async () => {
    if (!project) return;
    if (project.approval_status !== "approved") {
      setError("Approve the visual mockup before deploying.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await runStage(project.id, "deploy");
      await loadProjects();
      await loadRuns(project.id);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Deploy plan failed");
    } finally {
      setBusy(false);
    }
  };

  const changeMode = async (next) => {
    setMode(next);
    if (project) {
      await base44.entities.XtremeProject.update(project.id, { mode: next });
      await loadProjects();
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-[#9a9a9a]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#FFEA00]" /> Loading workspace…
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col bg-[#0a0a0a] text-[#f5f5f5]">
      <div className="flex items-center gap-2 border-b border-[#1e1e1e] bg-[#0d0d0d] px-3 py-2 lg:hidden">
        <img
          src="https://base44.app/api/apps/6a79444e821211169a147eee/files/mp/public/6a79444e821211169a147eee/a5b929571bbe01cae9a1b099cad08e75_xtreme-logo.jpg"
          alt="Xtreme Polishing Systems"
          className="h-7 w-7 rounded bg-white object-contain p-0.5"
        />
        <span className="text-[11px] font-extrabold tracking-tight text-[#f5f5f5]">XTREME POLISHING</span>
        <Link
          to="/knowledge"
          className="ml-auto inline-flex items-center gap-1 rounded-md border border-[#2a2a2a] px-2 py-1 text-[10px] text-[#c9c9c9] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00]"
        >
          <BookOpen className="h-3 w-3" /> Knowledge
        </Link>
        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#FFEA00]">Builder</span>
      </div>

      <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[240px_minmax(0,1fr)_360px]">
        <div className="hidden overflow-y-auto lg:block">
          <XtremeSidebar
            projects={projects}
            activeId={project?.id}
            onSelect={selectProject}
            onNew={() => setActiveId(null)}
          />
        </div>

        <main className="flex min-h-0 flex-col overflow-hidden">
          {project ? (
            <XtremeTopbar
              project={project}
              mode={mode}
              onMode={changeMode}
              busy={busy}
              onDeploy={deploy}
              onRollback={runNext}
              onPause={togglePause}
            />
          ) : (
            <div className="border-b border-[#1e1e1e] px-4 py-3">
              <h1 className="text-[15px] font-semibold text-[#f5f5f5]">New project</h1>
              <p className="text-[11px] text-[#6b6b6b]">Describe what to build below.</p>
            </div>
          )}

          {error && (
            <div className="mx-4 mt-3 flex items-start gap-2 rounded-md border border-[#7f1d1d] bg-[#2a0f0f] px-3 py-2 text-[12px] text-[#fca5a5]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b6b6b]">
                Run timeline
              </h2>
              {project && (
                <button
                  onClick={runNext}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] px-2 py-1 text-[10px] font-medium text-[#c9c9c9] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00] disabled:opacity-40"
                >
                  <PlayCircle className="h-3 w-3" /> Run next stage
                </button>
              )}
            </div>

            {project ? (
              <XtremeTimeline runs={runs} activeStage={busy ? project.stage : null} />
            ) : (
              <p className="rounded-lg border border-[#1e1e1e] bg-[#101010] p-4 text-[12px] text-[#6b6b6b]">
                No project selected. Describe what to build and the factory will plan it.
              </p>
            )}

            {project && (
              <div className="mt-5 rounded-lg border border-[#1e1e1e] bg-[#101010] p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Spend guard
                  </h3>
                  <span className="text-[10px] text-[#6b6b6b]">
                    ${project.spend_used || 0} / ${project.spend_cap || 150}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#1e1e1e]">
                  <div
                    className="h-full rounded-full bg-[#FFEA00]"
                    style={{ width: `${Math.min(100, ((project.spend_used || 0) / (project.spend_cap || 150)) * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-[#5c5c5c]">
                  Autonomous runs pause automatically at the cap.
                </p>
              </div>
            )}

            <XtremeWorkspace />

            {project?.brief && (
              <div className="mt-5 rounded-lg border border-[#1e1e1e] bg-[#101010] p-3">
                <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b6b6b]">
                  Brief
                </h3>
                <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-[#c9c9c9]">{project.brief}</p>
              </div>
            )}

            {project?.sandbox_ready && (
              <div className="mt-5 rounded-lg border border-[#1e1e1e] bg-[#101010] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Visual mockup approval
                  </h3>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      project.approval_status === "approved"
                        ? "bg-[#4ADE80]/15 text-[#4ADE80]"
                        : project.approval_status === "rejected"
                        ? "bg-[#F87171]/15 text-[#F87171]"
                        : "bg-[#FFEA00]/15 text-[#FFEA00]"
                    }`}
                  >
                    {project.approval_status || "pending"}
                  </span>
                </div>

                <div className="overflow-hidden rounded-md border border-[#242424] bg-[#0f0f0f]">
                  <div className="h-20 bg-gradient-to-br from-[#1c1c1c] to-[#111]" />
                  <div className="space-y-1.5 p-3">
                    <div className="text-[12px] font-semibold text-[#e8e8e8]">{project.name}</div>
                    <div className="text-[10px] text-[#6b6b6b]">
                      {project.architecture?.frontend || "Frontend plan pending"} ·{" "}
                      {project.architecture?.deploy || "AWS deploy"}
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => approve("approved")}
                    className="flex-1 rounded-md bg-[#4ADE80] px-2 py-1.5 text-[11px] font-bold text-black transition-opacity hover:opacity-90"
                  >
                    Approve mockup
                  </button>
                  <button
                    onClick={() => approve("rejected")}
                    className="flex-1 rounded-md border border-[#2a2a2a] px-2 py-1.5 text-[11px] font-medium text-[#c9c9c9] transition-colors hover:border-[#F87171] hover:text-[#F87171]"
                  >
                    Request changes
                  </button>
                </div>
                <p className="mt-1.5 text-[10px] text-[#5c5c5c]">
                  Deploy stays locked until the mockup is approved.
                </p>
              </div>
            )}
          </div>

          <XtremeComposer mode={mode} onSend={send} busy={busy} />
        </main>

        <div className="hidden min-h-0 lg:block">
          {project ? (
            <XtremePreview project={project} />
          ) : (
            <section className="h-full border-l border-[#1e1e1e] bg-[#0d0d0d] p-6 text-[12px] text-[#6b6b6b]">
              Preview appears once a project exists.
            </section>
          )}
        </div>
      </div>

      <div className="border-t border-[#1e1e1e] bg-[#0d0d0d] px-4 py-1.5 text-[10px] text-[#4a4a4a]">
        Xtreme Builder · autonomous factory · {project?.target || "AWS"} {project?.region || "us-east-1"}
      </div>
    </div>
  );
}