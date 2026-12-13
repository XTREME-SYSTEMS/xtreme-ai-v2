// applyCanvasMutation — the single mutation path for the Build Studio canvas.
//
// Both the in-app chat agent (frontend) and the app's MCP server (external GPT
// clients) call this function, so the canvas can never drift between them.
//
// Body:
//   canvas_id   — target canvas (optional; falls back to the build's canvas)
//   build_id    — AutoBuild to scope a new canvas to
//   prompt      — natural-language instruction; the LLM turns it into operations
//   operations  — explicit operations, applied in order (MCP / programmatic use)
//   message     — chat text to record when only operations are sent
//   create      — create the canvas if none exists
//
// Returns { canvas, reply, applied, operations }.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.43";
import {
  seedCanvas,
  applyOperations,
  buildMutationPrompt,
  MUTATION_SCHEMA,
} from "../../shared/canvasStudio.ts";

const json = (data: any, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const base44 = createClientFromRequest(req);

    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }
    if (!user) return json({ error: "Authentication required" }, 401);

    const body = await req.json().catch(() => ({}));
    const buildId = typeof body.build_id === "string" ? body.build_id : "";
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const source = typeof body.source === "string" ? body.source : "app";
    let operations: any[] = Array.isArray(body.operations) ? body.operations : [];

    // ── Resolve the canvas ──────────────────────────────────────────────
    let canvas: any = null;
    if (body.canvas_id) {
      try {
        canvas = await base44.entities.CanvasStudio.get(body.canvas_id);
      } catch {
        canvas = null;
      }
      if (!canvas) return json({ error: "Canvas not found" }, 404);
    } else {
      const query: any = { scope: buildId ? "build" : "personal" };
      if (buildId) query.build_id = buildId;
      const found = await base44.entities.CanvasStudio.filter(query, "-updated_date", 1);
      canvas = (Array.isArray(found) ? found[0] : found?.items?.[0]) || null;
    }

    if (!canvas) {
      if (!body.create && !buildId && !prompt && operations.length === 0) {
        return json({ error: "Canvas not found" }, 404);
      }
      let build: any = null;
      if (buildId) {
        try {
          build = await base44.entities.AutoBuild.get(buildId);
        } catch {
          build = null;
        }
      }
      const seed = seedCanvas({
        businessName: build?.business_name,
        industry: build?.industry,
      });
      canvas = await base44.entities.CanvasStudio.create({
        ...seed,
        owner_email: user.email,
        build_id: buildId,
        scope: buildId ? "build" : "personal",
      });
      if (!buildId && !prompt && operations.length === 0) {
        return json({ canvas, reply: "", applied: [], operations: [] });
      }
    }

    // ── Turn a natural-language instruction into operations ─────────────
    let reply = "";
    if (prompt && operations.length === 0) {
      try {
        const result: any = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt: buildMutationPrompt(canvas, prompt),
          response_json_schema: MUTATION_SCHEMA,
        });
        reply = typeof result?.reply === "string" ? result.reply : "";
        operations = Array.isArray(result?.operations) ? result.operations : [];
      } catch (e) {
        console.error("applyCanvasMutation: LLM error", e);
        return json(
          { error: "The studio agent couldn't read that instruction. Try rephrasing it." },
          502
        );
      }
    }

    // ── Apply and persist ───────────────────────────────────────────────
    const next = applyOperations(canvas, operations);
    const now = new Date().toISOString();
    const stamp = Date.now().toString(36);
    const chat: any[] = Array.isArray(canvas.chat) ? [...canvas.chat] : [];

    const userText = message || prompt;
    if (userText) {
      chat.push({ id: `m_${stamp}u`, role: "user", text: userText, at: now, ops: 0, source });
    }

    const agentText =
      reply ||
      (next.applied.length
        ? `Updated the canvas: ${next.applied.join(", ")}.`
        : "I didn't find a change in that instruction.");
    // Silent mutations (drag, inline edit, reset) only record chat when the
    // caller actually said something.
    if (userText && agentText) {
      chat.push({
        id: `m_${stamp}a`,
        role: "agent",
        text: agentText,
        at: now,
        ops: operations.length,
        source,
      });
    }

    const updated = await base44.entities.CanvasStudio.update(canvas.id, {
      nodes: next.nodes,
      edges: next.edges,
      sandbox: next.sandbox,
      chat: chat.slice(-60),
      version: (canvas.version || 1) + 1,
      last_mutation: operations
        .map((o: any) => (typeof o === "string" ? o : o?.op))
        .filter(Boolean)
        .join(","),
    });

    return json({
      canvas: updated,
      reply: agentText,
      applied: next.applied,
      operations,
    });
  } catch (e: any) {
    console.error("applyCanvasMutation failed", e);
    return json({ error: e?.message || "Could not update the canvas." }, 500);
  }
});