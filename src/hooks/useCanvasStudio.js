import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

// Loads a Build Studio canvas, keeps it live through realtime subscriptions,
// and sends every mutation through the shared applyCanvasMutation function —
// the same path the app's MCP server uses, so the two can never drift.
//
// Undo/redo keeps a small stack of graph snapshots on the client and restores
// one through the same mutation path (op: replace_graph), so a restore is
// recorded and synced exactly like any other change.

const MAX_HISTORY = 40;

const snapshotOf = (c) => ({
  nodes: JSON.parse(JSON.stringify(c?.nodes || [])),
  edges: JSON.parse(JSON.stringify(c?.edges || [])),
});

export default function useCanvasStudio({ canvasId, buildId }) {
  const [canvas, setCanvas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [historyState, setHistoryState] = useState({ canUndo: false, canRedo: false });
  const canvasRef = useRef(null);
  canvasRef.current = canvas;
  const historyRef = useRef({ stack: [], index: -1 });
  // Version of the last write this tab made — lets us tell our own realtime
  // echo apart from an external edit, so an echo never wipes the undo stack.
  const localVersionRef = useRef(0);
  const writingRef = useRef(false);

  const resetHistory = useCallback((c) => {
    historyRef.current = c ? { stack: [snapshotOf(c)], index: 0 } : { stack: [], index: -1 };
    setHistoryState({ canUndo: false, canRedo: false });
  }, []);

  const pushHistory = useCallback((c) => {
    if (!c) return;
    const h = historyRef.current;
    h.stack = h.stack.slice(0, h.index + 1);
    h.stack.push(snapshotOf(c));
    if (h.stack.length > MAX_HISTORY) h.stack.shift();
    h.index = h.stack.length - 1;
    setHistoryState({ canUndo: h.index > 0, canRedo: false });
  }, []);

  const ensure = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (canvasId) {
        const found = await base44.entities.CanvasStudio.get(canvasId);
        setCanvas(found);
        localVersionRef.current = found?.version || 0;
        resetHistory(found);
        return;
      }
      const query = buildId ? { build_id: buildId } : { scope: "personal" };
      const found = await base44.entities.CanvasStudio.filter(query, "-updated_date", 1);
      const existing = Array.isArray(found) ? found[0] : found?.items?.[0];
      if (existing) {
        setCanvas(existing);
        localVersionRef.current = existing?.version || 0;
        resetHistory(existing);
        return;
      }
      const res = await base44.functions.invoke("applyCanvasMutation", {
        create: true,
        build_id: buildId || "",
      });
      const created = res.data?.canvas || null;
      setCanvas(created);
      localVersionRef.current = created?.version || 0;
      resetHistory(created);
    } catch (e) {
      setError(
        e?.response?.data?.error || e?.message || "Couldn't load the studio canvas."
      );
    } finally {
      setLoading(false);
    }
  }, [canvasId, buildId, resetHistory]);

  useEffect(() => {
    ensure();
  }, [ensure]);

  // Realtime: an external MCP client (or another tab) writing the canvas
  // shows up here without a refresh.
  useEffect(() => {
    if (!canvas?.id) return;
    const id = canvas.id;
    const unsubscribe = base44.entities.CanvasStudio.subscribe((event) => {
      if (!event || (event.id && event.id !== id)) return;
      if (event.type === "delete") {
        setCanvas(null);
        setError("This canvas was deleted.");
        return;
      }
      if (event.data && event.data.id === id) {
        setCanvas(event.data);
        const incoming = event.data.version || 0;
        // An edit from somewhere else invalidates the local undo stack; our
        // own echo must not.
        if (!writingRef.current && incoming > localVersionRef.current) {
          localVersionRef.current = incoming;
          resetHistory(event.data);
        }
        return;
      }
      // Some payloads only carry the id — refetch so the canvas stays live.
      base44.entities.CanvasStudio.get(id).then(setCanvas).catch(() => {});
    });
    return unsubscribe;
  }, [canvas?.id, resetHistory]);

  const mutate = useCallback(
    async (payload) => {
      const current = canvasRef.current;
      if (!current?.id) return null;
      setBusy(true);
      setError("");
      writingRef.current = true;
      try {
        const res = await base44.functions.invoke("applyCanvasMutation", {
          canvas_id: current.id,
          ...payload,
        });
        if (res.data?.canvas) {
          setCanvas(res.data.canvas);
          localVersionRef.current = res.data.canvas.version || 0;
          pushHistory(res.data.canvas);
        }
        return res.data;
      } catch (e) {
        setError(
          e?.response?.data?.error || e?.message || "That change didn't save. Try again."
        );
        return null;
      } finally {
        setBusy(false);
        setTimeout(() => {
          writingRef.current = false;
        }, 1500);
      }
    },
    [pushHistory]
  );

  const send = useCallback(
    (text) => {
      const trimmed = (text || "").trim();
      if (!trimmed) return null;
      return mutate({ prompt: trimmed });
    },
    [mutate]
  );

  const addNode = useCallback(
    (type = "section") => {
      const nodes = canvasRef.current?.nodes || [];
      const lowest = nodes.reduce((max, n) => Math.max(max, n.y || 0), 0);
      const isStep = type === "step";
      return mutate({
        message: `Add a ${type} node`,
        operations: [
          {
            op: "add_node",
            node: {
              type,
              title: isStep ? "New step" : "New section",
              subtitle: isStep ? "Pipeline step" : "Website section",
              x: isStep ? 60 : 420,
              y: lowest + 120,
              data: isStep
                ? { status: "pending" }
                : { headline: "New section headline", body: "", cta: "Learn more" },
            },
          },
        ],
      });
    },
    [mutate]
  );

  // Drop a template (or a personalized contact block) at a board position.
  const addNodeAt = useCallback(
    (tpl, x, y) =>
      mutate({
        operations: [
          {
            op: "add_node",
            node: {
              type: tpl.type || "section",
              title: tpl.title || "New block",
              subtitle: tpl.subtitle || "",
              x: Math.max(0, Math.round(x || 0)),
              y: Math.max(0, Math.round(y || 0)),
              data: tpl.data || {},
            },
          },
        ],
      }),
    [mutate]
  );

  const moveNode = useCallback(
    (id, x, y) => mutate({ operations: [{ op: "move_node", id, x, y }] }),
    [mutate]
  );

  const updateNode = useCallback(
    (id, patch) => mutate({ operations: [{ op: "update_node", id, patch }] }),
    [mutate]
  );

  const removeNode = useCallback(
    (id) => mutate({ operations: [{ op: "remove_node", id }] }),
    [mutate]
  );

  const resetSandbox = useCallback(
    () => mutate({ message: "Reset the sandbox preview", operations: [{ op: "reset_sandbox" }] }),
    [mutate]
  );

  // Restore a snapshot without pushing it back onto the stack.
  const jump = useCallback(async (delta) => {
    const h = historyRef.current;
    const target = h.index + delta;
    if (target < 0 || target >= h.stack.length) return null;
    const current = canvasRef.current;
    if (!current?.id) return null;
    const snap = h.stack[target];
    setBusy(true);
    setError("");
    writingRef.current = true;
    try {
      const res = await base44.functions.invoke("applyCanvasMutation", {
        canvas_id: current.id,
        operations: [{ op: "replace_graph", nodes: snap.nodes, edges: snap.edges }],
      });
      if (res.data?.canvas) {
        setCanvas(res.data.canvas);
        localVersionRef.current = res.data.canvas.version || 0;
      }
      h.index = target;
      setHistoryState({
        canUndo: h.index > 0,
        canRedo: h.index < h.stack.length - 1,
      });
      return res.data;
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Couldn't restore that state.");
      return null;
    } finally {
      setBusy(false);
      setTimeout(() => {
        writingRef.current = false;
      }, 1500);
    }
  }, []);

  const undo = useCallback(() => jump(-1), [jump]);
  const redo = useCallback(() => jump(1), [jump]);

  return {
    canvas,
    loading,
    busy,
    error,
    reload: ensure,
    mutate,
    send,
    addNode,
    addNodeAt,
    moveNode,
    updateNode,
    removeNode,
    resetSandbox,
    undo,
    redo,
    canUndo: historyState.canUndo,
    canRedo: historyState.canRedo,
    clearError: () => setError(""),
  };
}