import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const STAGES = ["maximize", "research", "documents"];

const DOCS_A = ["vision", "architecture", "tech-stack", "data-schema", "api-spec", "mcp-server", "plugin", "skills", "prompt-system", "memory-system"];
const DOCS_B = ["credentials-security", "sandbox-environment", "deployment", "template-generator", "benchmark-report", "industry-research", "roadmap", "budget-and-llms", "qa-plan", "launch-checklist"];

const MAXIMIZE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    maximized_prompt: { type: "string" },
    objectives: { type: "array", items: { type: "string" } },
    success_metrics: { type: "array", items: { type: "string" } },
    constraints: { type: "array", items: { type: "string" } },
    open_questions: { type: "array", items: { type: "string" } },
    stack: {
      type: "object",
      properties: {
        frontend: { type: "string" },
        backend: { type: "string" },
        database: { type: "string" },
        auth: { type: "string" },
        deploy: { type: "string" },
        ai: { type: "string" },
        mcp: { type: "string" }
      }
    }
  },
  required: ["title", "maximized_prompt", "objectives", "stack"]
};

const RESEARCH_SCHEMA = {
  type: "object",
  properties: {
    benchmarks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          what_it_is: { type: "string" },
          strengths: { type: "array", items: { type: "string" } },
          weaknesses: { type: "array", items: { type: "string" } },
          url: { type: "string" },
          why_top: { type: "string" }
        }
      }
    },
    industry_research: {
      type: "object",
      properties: {
        local: { type: "string" },
        regional: { type: "string" },
        national: { type: "string" },
        summary: { type: "string" },
        sources: { type: "array", items: { type: "string" } }
      }
    },
    open_source: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          repo_url: { type: "string" },
          license: { type: "string" },
          what_it_is: { type: "string" },
          why_fit: { type: "string" }
        }
      }
    },
    free_llms: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          provider: { type: "string" },
          why: { type: "string" },
          limits: { type: "string" }
        }
      }
    },
    standards: { type: "array", items: { type: "string" } },
    risks: { type: "array", items: { type: "string" } }
  },
  required: ["benchmarks", "industry_research", "open_source", "free_llms", "risks"]
};

const DOCS_SCHEMA = {
  type: "object",
  properties: {
    documents: {
      type: "array",
      items: {
        type: "object",
        properties: {
          key: { type: "string" },
          title: { type: "string" },
          summary: { type: "string" },
          content: { type: "string" }
        }
      }
    }
  },
  required: ["documents"]
};

function context(build) {
  return [
    `GOAL: ${build.goal}`,
    `INDUSTRY: ${build.industry || "not specified"}`,
    `LOCATION: ${build.location || "not specified"}`,
    `PREFERRED PLATFORMS: ${(build.target_stack || []).join(", ") || "open"}`,
  ].join("\n");
}

function docPrompt(build, keys) {
  return `Write the documentation set for this build.

${context(build)}

ARCHITECT BRIEF:
${build.maximized_prompt || ""}

RESEARCH SUMMARY:
${JSON.stringify({
    benchmarks: (build.benchmarks || []).map((b) => b.name),
    open_source: (build.open_source || []).map((o) => o.name),
    free_llms: (build.free_llms || []).map((l) => l.name),
  })}

Write exactly these documents, in this order: ${keys.join(", ")}.

Rules:
- Every document must be specific to this build. No generic filler, no "TBD", no placeholders.
- Markdown only: a short intro line, then headings and bullets. 220-400 words each.
- "mcp-server" must cover: the tool surface (entities and actions to expose), auth model (OAuth), transport endpoint, and how an external client such as ChatGPT or an OpenAI assistant connects and writes back.
- "plugin" must cover the plugin/extension packaging for ChatGPT and other AI workspaces: name, description, auth, actions, and the manifest shape.
- "skills" must list the reusable agent skills as name, when to use, and step-by-step instructions.
- "prompt-system" must define the layered prompt architecture and include the actual system prompt text for the main agent.
- "memory-system" must define what is stored, where, retention, and how it is recalled.
- "credentials-security" must define secret handling, least privilege, and what is never stored in the database.
- "sandbox-environment" must define the isolated environment, its lifecycle, and how a preview is produced without touching live data.
- "template-generator" must define how a template pack is produced for each platform (aws, github, vercel, chatgpt, openai, base44) and what files it contains.
- "deployment" must give the concrete deployment path per platform with the environment variables required.

Return only JSON.`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { build_id, stage } = body || {};
    if (!build_id) return Response.json({ error: "build_id is required" }, { status: 400 });
    if (!STAGES.includes(stage)) return Response.json({ error: "Unknown stage" }, { status: 400 });

    const build = await base44.entities.UniversalBuild.get(build_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!build) return Response.json({ error: "Build not found" }, { status: 404 });

    if (stage === "maximize") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are the Prompt Transformer: a principal systems architect. A client gives a minimal goal. Maximize it into a production-grade build brief that a senior team could execute without asking follow-up questions.

${context(build)}

Rules:
- Decide, do not ask. Fill gaps with the most defensible choice.
- Recommend a concrete, boring, production stack covering: frontend, backend, database, auth, deploy, ai (LLM choice and why), mcp (how the system exposes itself to external AI clients such as ChatGPT, OpenAI, Claude, or Base44 MCP).
- Include the free / open-source option wherever one is genuinely good enough.
- Success metrics must be measurable numbers or events.
- Keep each array item under 240 characters. The maximized_prompt should be 300-500 words.`,
        response_json_schema: MAXIMIZE_SCHEMA,
      });

      const update = {
        title: res.title || build.goal.slice(0, 70),
        maximized_prompt: res.maximized_prompt || "",
        objectives: res.objectives || [],
        success_metrics: res.success_metrics || [],
        constraints: res.constraints || [],
        open_questions: res.open_questions || [],
        stack: res.stack || {},
        status: "researching",
        error: "",
      };
      await base44.entities.UniversalBuild.update(build_id, update);
      return Response.json({ ok: true, stage, build: { ...build, ...update } });
    }

    if (stage === "research") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Research the market for this build and return only the highest-rated findings.

${context(build)}

ARCHITECT BRIEF:
${build.maximized_prompt || ""}

Produce:
1. benchmarks — EXACTLY the top 3 existing systems most similar to this build, chosen for the highest real adoption, review scores or open-source traction. For each: name, what_it_is, 3 strengths, 3 weaknesses, url, why_top.
2. industry_research — the industry for this build at three levels: local (the city/region given), regional, national. Cover demand, market size signals, who buys, what they pay, and who the competitors are. Add a summary and the source URLs used.
3. open_source — 6 to 10 free, actively maintained open-source projects on GitHub that could be used or adapted for this build: name, repo_url, license, what_it_is, why_fit.
4. free_llms — 5 to 8 free or free-tier LLM options that fit this build: name, provider, why, limits.
5. standards — the architecture, security and privacy standards that apply.
6. risks — the top 6 risks in one line each.

Only state what a real source supports. Never invent a URL or a repository.`,
        add_context_from_internet: true,
        response_json_schema: RESEARCH_SCHEMA,
      });

      const update = {
        benchmarks: res.benchmarks || [],
        industry_research: res.industry_research || {},
        open_source: res.open_source || [],
        free_llms: res.free_llms || [],
        standards: res.standards || [],
        risks: res.risks || [],
        status: "writing",
      };
      await base44.entities.UniversalBuild.update(build_id, update);
      return Response.json({ ok: true, stage, build: { ...build, ...update } });
    }

    // stage === "documents" — two batches in parallel to stay inside one call's output budget.
    const [batchA, batchB] = await Promise.all([
      base44.integrations.Core.InvokeLLM({ prompt: docPrompt(build, DOCS_A), response_json_schema: DOCS_SCHEMA }),
      base44.integrations.Core.InvokeLLM({ prompt: docPrompt(build, DOCS_B), response_json_schema: DOCS_SCHEMA }),
    ]);

    const ordered = [...(batchA.documents || []), ...(batchB.documents || [])].filter((d) => d && d.key && d.content);

    const existing = await base44.entities.BuildDoc.filter({ build_id }, { limit: 100 });
    if (existing.items?.length) await base44.entities.BuildDoc.deleteMany({ build_id });

    const rows = ordered.map((d, i) => ({
      build_id,
      key: d.key,
      title: d.title || d.key,
      summary: d.summary || "",
      content: d.content,
      order: i,
    }));
    if (rows.length) await base44.entities.BuildDoc.bulkCreate(rows);

    const update = { status: "complete", doc_count: rows.length };
    await base44.entities.UniversalBuild.update(build_id, update);
    return Response.json({ ok: true, stage, doc_count: rows.length });
  } catch (error) {
    console.error("transformPrompt failed", error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}