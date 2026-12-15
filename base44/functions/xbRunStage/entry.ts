import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const STAGES = ["plan", "research", "build", "validate", "deploy"];

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    brief: { type: "string" },
    architecture: {
      type: "object",
      properties: {
        frontend: { type: "string" },
        backend: { type: "string" },
        data: { type: "string" },
        auth: { type: "string" },
        deploy: { type: "string" },
        ai: { type: "string" }
      }
    },
    acceptance_tests: { type: "array", items: { type: "string" } },
    risks: { type: "array", items: { type: "string" } }
  },
  required: ["brief", "architecture", "acceptance_tests"]
};

const RESEARCH_SCHEMA = {
  type: "object",
  properties: {
    benchmarks: {
      type: "array",
      items: {
        type: "object",
        properties: { name: { type: "string" }, why: { type: "string" }, url: { type: "string" } }
      }
    },
    sources: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          url: { type: "string" },
          license: { type: "string" },
          note: { type: "string" }
        }
      }
    },
    models: {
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
    license_warnings: { type: "array", items: { type: "string" } }
  },
  required: ["benchmarks", "sources", "models"]
};

const BUILD_SCHEMA = {
  type: "object",
  properties: {
    files: {
      type: "array",
      items: { type: "object", properties: { path: { type: "string" }, purpose: { type: "string" } } }
    },
    schemas: { type: "array", items: { type: "string" } },
    prompts: { type: "array", items: { type: "string" } },
    mcp_tools: {
      type: "array",
      items: { type: "object", properties: { name: { type: "string" }, description: { type: "string" } } }
    }
  },
  required: ["files", "schemas", "mcp_tools"]
};

const VALIDATE_SCHEMA = {
  type: "object",
  properties: {
    verdict: { type: "string" },
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          check: { type: "string" },
          severity: { type: "string" },
          detail: { type: "string" },
          fix: { type: "string" }
        }
      }
    }
  },
  required: ["verdict", "findings"]
};

const DEPLOY_SCHEMA = {
  type: "object",
  properties: {
    services: { type: "array", items: { type: "string" } },
    iam: { type: "array", items: { type: "string" } },
    env_vars: { type: "array", items: { type: "string" } },
    steps: { type: "array", items: { type: "string" } },
    rollback: { type: "string" },
    cost_note: { type: "string" }
  },
  required: ["services", "steps", "rollback"]
};

function ctx(project) {
  return `PROJECT: ${project.name}
GOAL: ${project.goal}
MODE: ${project.mode}
TARGET: ${project.target} ${project.region}
BRIEF: ${project.brief || "(not written yet)"}
ARCHITECTURE: ${JSON.stringify(project.architecture || {})}`;
}

function toMarkdown(title, obj) {
  const lines = [`# ${title}`, ""];
  for (const [key, value] of Object.entries(obj)) {
    lines.push(`## ${key.replace(/_/g, " ")}`);
    if (Array.isArray(value)) {
      value.forEach((v) => {
        if (typeof v === "string") lines.push(`- ${v}`);
        else lines.push(`- ${Object.entries(v).map(([k, x]) => `${k}: ${x}`).join(" · ")}`);
      });
    } else if (value && typeof value === "object") {
      Object.entries(value).forEach(([k, v]) => lines.push(`- **${k}**: ${v}`));
    } else {
      lines.push(String(value ?? ""));
    }
    lines.push("");
  }
  return lines.join("\n");
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { project_id, stage } = body || {};
    if (!project_id) return Response.json({ error: "project_id is required" }, { status: 400 });
    if (!STAGES.includes(stage)) return Response.json({ error: "Unknown stage" }, { status: 400 });

    const project = await base44.entities.XtremeProject.get(project_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!project) return Response.json({ error: "Project not found" }, { status: 404 });
    if (project.status === "paused") return Response.json({ error: "Project is paused" }, { status: 409 });

    const run = await base44.entities.XtremeRun.create({
      project_id,
      stage,
      status: "running",
      summary: `${stage} started`,
    });

    let update = { stage };
    let artifact = null;

    if (stage === "plan") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are the Xtreme Builder architect. Turn this goal into an executable build plan.

${ctx(project)}

Rules: decide, do not ask. Target AWS first with GitHub for source. Keep each acceptance test measurable.`,
        response_json_schema: PLAN_SCHEMA,
      });
      update = {
        ...update,
        brief: res.brief,
        architecture: res.architecture || {},
        acceptance_tests: res.acceptance_tests || [],
        risks: res.risks || [],
        status: "planning",
      };
      artifact = { kind: "brief", title: "Build brief & architecture", summary: res.brief?.slice(0, 120), content: toMarkdown("Build brief", res) };
    }

    if (stage === "research") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Research the build below and return only high-confidence findings.

${ctx(project)}

Return: the top 3 benchmark systems, open-source sources with their licences, free or low-cost model options, and any licence warnings. Never invent a URL.`,
        add_context_from_internet: true,
        response_json_schema: RESEARCH_SCHEMA,
      });
      update = { ...update, status: "researching" };
      artifact = { kind: "research", title: "Research & benchmarks", summary: `${res.benchmarks?.length || 0} benchmarks, ${res.sources?.length || 0} sources`, content: toMarkdown("Research", res) };
    }

    if (stage === "build") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Produce the build manifest for this project.

${ctx(project)}

List the files to generate with their purpose, the data schemas, the prompts, and the MCP tools this system should expose. Be specific and implementation-ready.`,
        response_json_schema: BUILD_SCHEMA,
      });
      update = { ...update, status: "building", sandbox_ready: true, preview_url: `sandbox.xtremebuilder.app/${project.id.slice(0, 8)}` };
      artifact = { kind: "build", title: "Build manifest", summary: `${res.files?.length || 0} files planned`, content: toMarkdown("Build manifest", res) };
    }

    if (stage === "validate") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Act as a release gate. Review this project against build, security, accessibility, responsive and secret-handling criteria.

${ctx(project)}

Return a verdict (pass, warn or fail) and findings with severity (critical, high, medium, low).`,
        response_json_schema: VALIDATE_SCHEMA,
      });
      const critical = (res.findings || []).some((f) => f.severity === "critical");
      update = {
        ...update,
        validation: res.findings || [],
        status: critical ? "blocked" : "validating",
      };
      artifact = { kind: "validation", title: "Validation report", summary: `${res.verdict} · ${(res.findings || []).length} findings`, content: toMarkdown("Validation", res) };
    }

    if (stage === "deploy") {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Write the reviewed AWS deployment plan for this project. Do not execute anything.

${ctx(project)}

Include the AWS services, least-privilege IAM permissions, environment variables (names only, never values), ordered steps, rollback procedure, and a cost note.`,
        response_json_schema: DEPLOY_SCHEMA,
      });
      update = { ...update, deploy_plan: res, status: "ready" };
      artifact = { kind: "deploy", title: "AWS deployment plan", summary: `${res.services?.length || 0} services · rollback defined`, content: toMarkdown("AWS deployment plan", res) };
    }

    await base44.entities.XtremeProject.update(project_id, update);

    if (artifact) {
      await base44.entities.XtremeArtifact.create({ project_id, version: 1, ...artifact });
    }

    await base44.entities.XtremeRun.update(run.id, {
      status: "complete",
      summary: artifact?.summary || `${stage} complete`,
    });

    const fresh = await base44.entities.XtremeProject.get(project_id);
    return Response.json({ ok: true, project: fresh, run_id: run.id });
  } catch (error) {
    console.error("xbRunStage failed", error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}