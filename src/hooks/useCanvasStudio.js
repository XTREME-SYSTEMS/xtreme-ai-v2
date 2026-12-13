import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

// Loads a Build Studio canvas, keeps it live through realtime subscriptions,
// and sends every mutation through the shared applyCanvasMutation function —
// the same path the app's MCP server uses, so the two can never drift.
export default function useCanvasStudio({ canvasId, buildId }) {
  const [canvas, setCanvas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  canvasRef.current = canvas;

  const ensure = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (canvasId) {
        const found = await base44.entities.CanvasStudio.get(canvasId);
        setCanvas(found);
        return;
      }
      const query = buildId ? { build_id: buildId } : { scope: "personal" };
      const found = await base44.entities.CanvasStudio.filter(query, "-updated_date", 1);
      const existing = Array.isArray(found) ? found[0] : found?.items?.[0];
      if (existing) {
        setCanvas(existing);
        return;
      }
      const res = await base44.functions.invoke("applyCanvasMutation", {
        create: true,
        build_id: buildId || "",
      });
      setCanvas(res.data?.canvas || null);
    } catch (e) {
      setError(
        e?.response?.data?.error || e?.message || "Couldn't load the studio canvas."
      );
    } finally {
      setLoading(false);
    }
  }, [canvasId, buildId]);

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
        return;
      }
      // Some payloads only carry the id — refetch so the canvas stays live.
      base44.entities.CanvasStudio.get(id).then(setCanvas).catch(() => {});
    });
    return unsubscribe;
  }, [canvas?.id]);

  const mutate = useCallback(
    async (payload) => {
      const current = canvasRef.current;
      if (!current?.id) return null;
      setBusy(true);
      setError("");
      try {
        const res = await base44.functions.invoke("applyCanvasMutation", {
          canvas_id: current.id,
          ...payload,
        });
        if (res.data?.canvas) setCanvas(res.data.canvas);
        return res.data;
      } catch (e) {
        setError(
          e?.response?.data?.error || e?.message || "That change didn't save. Try again."
        );
        return null;
      } finally {
        setBusy(false);
      }
    },
    []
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

  return {
    canvas,
    loading,
    busy,
    error,
    reload: ensure,
    mutate,
    send,
    addNode,
    moveNode,
    updateNode,
    removeNode,
    resetSandbox,
    clearError: () => setError(""),
  };
}