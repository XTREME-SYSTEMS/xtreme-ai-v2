// ============================================================
// canvasStudio.ts — the Build Studio canvas model
// ------------------------------------------------------------
// Shared by the applyCanvasMutation backend function, which is
// the ONE mutation path for both the in-app chat agent and the
// app's MCP server. It seeds new canvases, applies operations
// deterministically, and builds the prompt the LLM turns a
// natural-language instruction into operations with.
// ============================================================

export const CANVAS_NODE_TYPES = ["step", "section", "brand", "content", "asset"];

const uid = (prefix = "n") => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

// Column/row grid the agent and the canvas share: steps on the left,
// website sections in the middle, brand/content/assets on the right.
export const CANVAS_GRID = { stepX: 60, sectionX: 420, sideX: 760, rowH: 104, sectionRowH: 150 };

export function seedCanvas(params: Record<string, any> = {}) {
  const businessName = params.businessName || "New Build";
  const industry = params.industry || "local service";
  const nodes: any[] = [];
  const edges: any[] = [];

  const steps = [
    { title: "Discover", subtitle: "Market + competitor research", status: "done" },
    { title: "Business profile", subtitle: "Offer, area, services", status: "done" },
    { title: "Vision & strategy", subtitle: "Why we win", status: "active" },
    { title: "Content", subtitle: "Copy for every section", status: "pending" },
    { title: "Brand & design", subtitle: "Logo, palette, type", status: "pending" },
    { title: "Website", subtitle: "Compose and publish", status: "pending" },
    { title: "Launch", subtitle: "Domain, SEO, handoff", status: "pending" },
  ];
  steps.forEach((s, i) => {
    nodes.push({
      id: `step_${i + 1}`,
      type: "step",
      title: s.title,
      subtitle: s.subtitle,
      x: CANVAS_GRID.stepX,
      y: 60 + i * CANVAS_GRID.rowH,
      data: { status: s.status, notes: "" },
    });
    if (i > 0) edges.push({ id: `e_step_${i}`, from: `step_${i}`, to: `step_${i + 1}` });
  });

  const sections = [
    {
      title: "Hero",
      headline: `${businessName} — ${industry} done right`,
      body: "Clear pricing, a crew that shows up, and a site left spotless.",
      cta: "Get a quote",
    },
    {
      title: "Services",
      headline: "What we do",
      body: "Three clear offers, starting prices, and exactly what is included.",
      cta: "See services",
    },
    {
      title: "Proof",
      headline: "Work that speaks for itself",
      body: "Recent projects, reviews, and before/after photos.",
      cta: "View projects",
    },
    {
      title: "Final CTA",
      headline: "Ready to start?",
      body: "Book a walkthrough and get a fixed quote in 48 hours.",
      cta: "Book now",
    },
  ];
  sections.forEach((s, i) => {
    nodes.push({
      id: `section_${i + 1}`,
      type: "section",
      title: s.title,
      subtitle: "Website section",
      x: CANVAS_GRID.sectionX,
      y: 60 + i * CANVAS_GRID.sectionRowH,
      data: { headline: s.headline, body: s.body, cta: s.cta },
    });
    if (i > 0) edges.push({ id: `e_section_${i}`, from: `section_${i}`, to: `section_${i + 1}` });
  });

  nodes.push({
    id: "brand_1",
    type: "brand",
    title: "Brand",
    subtitle: businessName,
    x: CANVAS_GRID.sideX,
    y: 60,
    data: {
      name: businessName,
      tagline: `${industry} you can trust`,
      primary: "#FFEA00",
      accent: "#000000",
      voice: "confident, plain-spoken",
    },
  });
  nodes.push({
    id: "content_1",
    type: "content",
    title: "Headline set",
    subtitle: "12 variants",
    x: CANVAS_GRID.sideX,
    y: 250,
    data: { headline: "Hero + section headlines", body: "", cta: "" },
  });
  nodes.push({
    id: "content_2",
    type: "content",
    title: "Service copy",
    subtitle: "3 offers",
    x: CANVAS_GRID.sideX,
    y: 380,
    data: { headline: "Service descriptions", body: "", cta: "" },
  });
  nodes.push({
    id: "asset_1",
    type: "asset",
    title: "Logo",
    subtitle: "Primary + mark",
    x: CANVAS_GRID.sideX,
    y: 510,
    data: { notes: "Gold on black" },
  });
  nodes.push({
    id: "asset_2",
    type: "asset",
    title: "Gallery",
    subtitle: "Project photos",
    x: CANVAS_GRID.sideX,
    y: 640,
    data: { notes: "6 images" },
  });

  edges.push({ id: "e_brand_hero", from: "brand_1", to: "section_1" });
  edges.push({ id: "e_content_services", from: "content_2", to: "section_2" });
  edges.push({ id: "e_step_brand", from: "step_5", to: "brand_1" });

  return {
    name: `${businessName} canvas`,
    nodes,
    edges,
    chat: [
      {
        id: uid("m"),
        role: "agent",
        text: `This is your ${businessName} build canvas. Tell me what to change — "add a pricing section", "rewrite the hero", "move proof above services" — and I'll update the canvas.`,
        at: new Date().toISOString(),
        ops: 0,
        source: "app",
      },
    ],
    sandbox: { device: "desktop", preview_open: false },
    version: 1,
  };
}

// Deterministic application of a list of operations. Both the in-app agent
// and an external MCP client land here, so the canvas can never drift.
export function applyOperations(canvas: any, rawOps: any[] = []) {
  let nodes: any[] = Array.isArray(canvas?.nodes) ? [...canvas.nodes] : [];
  let edges: any[] = Array.isArray(canvas?.edges) ? [...canvas.edges] : [];
  let sandbox: any = canvas?.sandbox ? { ...canvas.sandbox } : {};
  const applied: string[] = [];

  const num = (v: any, fallback: number) => (Number.isFinite(Number(v)) ? Number(v) : fallback);
  // LLM output often carries nulls for untouched fields — never let those wipe
  // an existing value.
  const clean = (obj: any) =>
    Object.fromEntries(
      Object.entries(obj || {}).filter(([, v]) => v !== null && v !== undefined)
    );

  for (const raw of rawOps) {
    const op: any = typeof raw === "string" ? { op: raw } : raw || {};
    const kind = op.op || op.type;

    if (kind === "add_node") {
      const n = op.node || {};
      const node = {
        id: n.id || uid("n"),
        type: CANVAS_NODE_TYPES.includes(n.type) ? n.type : "section",
        title: n.title || "Untitled node",
        subtitle: n.subtitle || "",
        x: num(n.x, CANVAS_GRID.sectionX),
        y: num(n.y, 700),
        data: n.data && typeof n.data === "object" ? clean(n.data) : {},
      };
      const idx = nodes.findIndex((x) => x.id === node.id);
      if (idx >= 0) nodes[idx] = { ...nodes[idx], ...node };
      else nodes.push(node);
      applied.push(`added "${node.title}"`);
    } else if (kind === "update_node") {
      const patch = op.patch && typeof op.patch === "object" ? op.patch : {};
      const idx = nodes.findIndex((x) => x.id === op.id);
      if (idx < 0) continue;
      const current = nodes[idx];
      nodes[idx] = {
        ...current,
        ...(patch.title !== undefined ? { title: String(patch.title) } : {}),
        ...(patch.subtitle !== undefined ? { subtitle: String(patch.subtitle) } : {}),
        ...(patch.type !== undefined && CANVAS_NODE_TYPES.includes(patch.type) ? { type: patch.type } : {}),
        ...(patch.x !== undefined ? { x: num(patch.x, current.x) } : {}),
        ...(patch.y !== undefined ? { y: num(patch.y, current.y) } : {}),
        data: patch.data && typeof patch.data === "object" ? { ...(current.data || {}), ...clean(patch.data) } : current.data || {},
      };
      applied.push(`updated "${nodes[idx].title}"`);
    } else if (kind === "move_node") {
      const idx = nodes.findIndex((x) => x.id === op.id);
      if (idx < 0) continue;
      nodes[idx] = { ...nodes[idx], x: num(op.x, nodes[idx].x), y: num(op.y, nodes[idx].y) };
      applied.push(`moved "${nodes[idx].title}"`);
    } else if (kind === "remove_node") {
      const node = nodes.find((x) => x.id === op.id);
      if (!node) continue;
      nodes = nodes.filter((x) => x.id !== op.id);
      edges = edges.filter((e) => e.from !== op.id && e.to !== op.id);
      applied.push(`removed "${node.title}"`);
    } else if (kind === "add_edge") {
      if (!op.from || !op.to) continue;
      const exists = edges.some((e) => e.from === op.from && e.to === op.to);
      if (!exists) edges.push({ id: uid("e"), from: op.from, to: op.to, label: op.label || "" });
      applied.push("connected two nodes");
    } else if (kind === "remove_edge") {
      edges = edges.filter((e) => e.id !== op.id);
      applied.push("removed a connection");
    } else if (kind === "replace_graph") {
      // Undo / redo: restore a whole snapshot of the graph in one step.
      const nextNodes = Array.isArray(op.nodes) ? op.nodes : nodes;
      const nextEdges = Array.isArray(op.edges) ? op.edges : edges;
      nodes = nextNodes
        .filter((n: any) => n && typeof n === "object")
        .map((n: any) => ({
          id: n.id || uid("n"),
          type: CANVAS_NODE_TYPES.includes(n.type) ? n.type : "section",
          title: n.title || "Untitled node",
          subtitle: n.subtitle || "",
          x: num(n.x, CANVAS_GRID.sectionX),
          y: num(n.y, 700),
          data: n.data && typeof n.data === "object" ? clean(n.data) : {},
        }));
      const ids = new Set(nodes.map((n: any) => n.id));
      edges = nextEdges.filter(
        (e: any) => e && ids.has(e.from) && ids.has(e.to)
      );
      applied.push("restored a previous canvas state");
    } else if (kind === "reset_sandbox") {
      sandbox = { ...sandbox, preview_open: false, last_reset: new Date().toISOString() };
      applied.push("reset the sandbox");
    } else if (kind === "set_device") {
      const device = ["desktop", "tablet", "mobile"].includes(op.device) ? op.device : sandbox.device || "desktop";
      sandbox = { ...sandbox, device };
      applied.push(`preview set to ${device}`);
    }
  }

  return { nodes, edges, sandbox, applied };
}

export function summarizeCanvas(canvas: any) {
  const nodes = Array.isArray(canvas?.nodes) ? canvas.nodes : [];
  const edges = Array.isArray(canvas?.edges) ? canvas.edges : [];
  const lines = nodes.map((n: any) => {
    const status = n.data?.status ? ` | status=${n.data.status}` : "";
    const extra = n.data?.headline ? ` | headline="${n.data.headline}"` : "";
    return `- ${n.id} | ${n.type} | "${n.title}"${n.subtitle ? ` (${n.subtitle})` : ""} | x=${Math.round(n.x || 0)} y=${Math.round(n.y || 0)}${status}${extra}`;
  });
  const edgeLines = edges.map((e: any) => `${e.from}->${e.to}`);
  return `NODES:\n${lines.join("\n") || "(none)"}\n\nEDGES: ${edgeLines.join(", ") || "(none)"}`;
}

export function buildMutationPrompt(canvas: any, instruction: string) {
  return `You are the Build Studio agent inside a contractor growth platform. You edit a visual build canvas by returning a small list of operations. You never write prose outside the JSON.

CURRENT CANVAS (id ${canvas?.id || "new"}):
${summarizeCanvas(canvas)}

NODE TYPES
- step: a build pipeline step (Discover, Profile, Vision, Content, Brand, Website, Launch). data.status = pending | active | done.
- section: a website section rendered top-to-bottom by y. data = { headline, body, cta }.
- brand: the brand block. data = { name, tagline, primary, accent, voice }. Keep primary gold (#FFEA00) and accent black unless asked.
- content: a copy block. data = { headline, body }.
- asset: logo, gallery, images. data = { notes }.

LAYOUT GRID — keep the canvas tidy: steps at x=${CANVAS_GRID.stepX} (y 60, 164, 268 … step ${CANVAS_GRID.rowH} apart), website sections at x=${CANVAS_GRID.sectionX} (y 60, 210, 360 … ${CANVAS_GRID.sectionRowH} apart), brand/content/assets at x=${CANVAS_GRID.sideX}.

OPERATIONS (apply in order)
- {"op":"add_node","node":{"id":"new id or omit","type":"section","title":"…","subtitle":"…","x":420,"y":660,"data":{…}}}
- {"op":"update_node","id":"existing id","patch":{"title":"…","data":{"headline":"…"}}}
- {"op":"move_node","id":"existing id","x":420,"y":660}
- {"op":"remove_node","id":"existing id"}
- {"op":"add_edge","from":"id","to":"id"}
- {"op":"remove_edge","id":"edge id"}
- {"op":"reset_sandbox"}

RULES
1. Only change what the instruction asks for. Do not rebuild the whole canvas.
2. Reference real node ids from the canvas above for update/move/remove.
3. New sections need real, specific copy — never placeholders like "Lorem ipsum".
4. Keep the reply to one short sentence describing the change.

INSTRUCTION: ${instruction}`;
}

// JSON schema the LLM answers in.
export const MUTATION_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "One short sentence describing what changed" },
    operations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          op: {
            type: "string",
            enum: ["add_node", "update_node", "move_node", "remove_node", "add_edge", "remove_edge", "reset_sandbox"],
          },
          id: { type: "string" },
          node: {
            type: "object",
            properties: {
              id: { type: "string" },
              type: { type: "string", enum: ["step", "section", "brand", "content", "asset"] },
              title: { type: "string" },
              subtitle: { type: "string" },
              x: { type: "number" },
              y: { type: "number" },
              data: {
                type: "object",
                properties: {
                  headline: { type: "string" },
                  body: { type: "string" },
                  cta: { type: "string" },
                  name: { type: "string" },
                  tagline: { type: "string" },
                  primary: { type: "string" },
                  accent: { type: "string" },
                  voice: { type: "string" },
                  status: { type: "string" },
                  notes: { type: "string" },
                },
              },
            },
          },
          patch: {
            type: "object",
            properties: {
              title: { type: "string" },
              subtitle: { type: "string" },
              x: { type: "number" },
              y: { type: "number" },
              data: {
                type: "object",
                properties: {
                  headline: { type: "string" },
                  body: { type: "string" },
                  cta: { type: "string" },
                  name: { type: "string" },
                  tagline: { type: "string" },
                  primary: { type: "string" },
                  accent: { type: "string" },
                  voice: { type: "string" },
                  status: { type: "string" },
                  notes: { type: "string" },
                },
              },
            },
          },
          x: { type: "number" },
          y: { type: "number" },
          from: { type: "string" },
          to: { type: "string" },
          label: { type: "string" },
        },
        required: ["op"],
      },
    },
  },
  required: ["reply", "operations"],
};