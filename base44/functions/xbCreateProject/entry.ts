import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const goal = String(body.goal || "").trim();
    const mode = ["manual", "hybrid", "autonomous"].includes(body.mode) ? body.mode : "hybrid";
    const path = ["new_app", "refactor", "undecided"].includes(body.path) ? body.path : "undecided";

    if (goal.length < 8) return Response.json({ error: "Describe the goal in a few more words" }, { status: 400 });

    const name = String(body.name || goal).slice(0, 64);

    const project = await base44.entities.XtremeProject.create({
      name,
      goal,
      mode,
      path,
      status: "draft",
      stage: "plan",
      target: "AWS",
      region: body.region || "us-east-1",
      sandbox_ready: false,
      spend_cap: Number(body.spend_cap) || 150,
      spend_used: 0,
      logs: [`created by ${user.email || "owner"}`],
    });

    return Response.json({ ok: true, project });
  } catch (error) {
    console.error("xbCreateProject failed", error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}