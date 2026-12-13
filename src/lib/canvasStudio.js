// Canvas model helpers for the Build Studio frontend.
// The mutation engine lives on the server (applyCanvasMutation) so the
// in-app agent and external MCP clients share one source of truth; this
// module only holds presentation metadata and the preview model.

export const NODE_TYPE_META = {
  step: {
    label: "Build step",
    icon: "step",
    dot: "bg-amber-400",
    chip: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  },
  section: {
    label: "Website section",
    icon: "section",
    dot: "bg-sky-400",
    chip: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  },
  brand: {
    label: "Brand",
    icon: "brand",
    dot: "bg-fuchsia-400",
    chip: "border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-300",
  },
  content: {
    label: "Content",
    icon: "content",
    dot: "bg-emerald-400",
    chip: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  },
  asset: {
    label: "Asset",
    icon: "asset",
    dot: "bg-violet-400",
    chip: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  },
};

export const NODE_TYPES = Object.keys(NODE_TYPE_META);

export const STARTER_PROMPTS = [
  "Add a pricing section after services",
  "Rewrite the hero headline for homeowners",
  "Move the proof section above services",
  "Mark the content step as done",
];

// Compose the preview site from the canvas: sections top-to-bottom by y,
// with the brand block supplying name, tagline and palette.
export function previewModel(nodes = []) {
  const list = Array.isArray(nodes) ? nodes : [];
  const brandNode = list.find((n) => n.type === "brand");
  const sections = list
    .filter((n) => n.type === "section")
    .sort((a, b) => (a.y || 0) - (b.y || 0))
    .map((n) => ({
      id: n.id,
      title: n.title || "Section",
      headline: n.data?.headline || n.title || "",
      body: n.data?.body || "",
      cta: n.data?.cta || "",
    }));
  const steps = list
    .filter((n) => n.type === "step")
    .sort((a, b) => (a.y || 0) - (b.y || 0))
    .map((n) => ({
      id: n.id,
      title: n.title,
      status: n.data?.status || "pending",
    }));
  return {
    brand: {
      name: brandNode?.data?.name || brandNode?.title || "Your brand",
      tagline: brandNode?.data?.tagline || "",
      primary: brandNode?.data?.primary || "#FFEA00",
      accent: brandNode?.data?.accent || "#000000",
    },
    sections,
    steps,
  };
}

export const DEVICE_WIDTH = { desktop: 1040, tablet: 768, mobile: 390 };

export const PREVIEW_DEVICES = [
  { value: "desktop", label: "Desktop" },
  { value: "tablet", label: "Tablet" },
  { value: "mobile", label: "Mobile" },
];