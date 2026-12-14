import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    intent: { type: 'string' },
    suggested_action: { type: 'string' },
  },
};

// The operator assistant. One shared brain: company knowledge, the agent
// roster and the open task list are loaded before every turn, and the turn is
// written back as memory.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const prompt = (body.prompt || '').trim();
    if (!prompt) return Response.json({ error: 'prompt is required' }, { status: 400 });

    const sessionId = body.session_id || crypto.randomUUID();
    const mode = ['voice', 'chat', 'touch'].includes(body.mode) ? body.mode : 'chat';

    const [profiles, agents, tasks, history] = await Promise.allSettled([
      base44.entities.CompanyProfile.list({ sort: '-created_date', limit: 1 }),
      base44.entities.AgentRoster.list({ sort: 'order', limit: 30 }),
      base44.entities.OperatorTask.filter({ done: false }, { sort: '-created_date', limit: 15 }),
      base44.entities.AssistantMessage.filter({ session_id: sessionId }, { sort: 'created_date', limit: 12 }),
    ]);

    const profile = profiles.status === 'fulfilled'
      ? (Array.isArray(profiles.value) ? profiles.value[0] : profiles.value?.items?.[0]) || null
      : null;
    const roster = agents.status === 'fulfilled'
      ? (Array.isArray(agents.value) ? agents.value : agents.value?.items || [])
      : [];
    const openTasks = tasks.status === 'fulfilled' ? tasks.value?.items || [] : [];
    const recent = history.status === 'fulfilled' ? history.value?.items || [] : [];

    let knowledge = [];
    if (profile) {
      const entries = await base44.entities.KnowledgeEntry
        .filter({ company_id: profile.id, approved: true }, { sort: '-created_date', limit: 40 })
        .catch(() => ({ items: [] }));
      knowledge = entries.items || [];
    }

    const knowledgeBlock = knowledge.length
      ? knowledge.map((k) => `- [${k.category}] ${k.title}: ${k.content}`).join('\n')
      : 'No approved company knowledge yet.';
    const companyBlock = profile
      ? `${profile.name}${profile.industry ? ` — ${profile.industry}` : ''}\n${profile.summary || ''}\nProducts: ${(profile.products || []).join(', ') || 'unknown'}\nServices: ${(profile.services || []).join(', ') || 'unknown'}`
      : 'No company profile ingested yet.';
    const rosterBlock = roster.length
      ? roster.map((a) => `- ${a.name} (${a.cadence || 'manual'}): ${a.role || ''}`).join('\n')
      : 'No agents registered.';
    const taskBlock = openTasks.length
      ? openTasks.map((t) => `- ${t.title}${t.due_at ? ` (${t.due_at})` : ''}`).join('\n')
      : 'No open tasks.';
    const historyBlock = recent.length
      ? recent.map((m) => `${m.role}: ${m.content}`).join('\n')
      : 'This is the first turn.';

    const promptText = `You are the XPS Operator assistant — the hands-free brain of a flooring contractor's growth system. You answer briefly and concretely, in the operator's own language, as if speaking out loud. Never invent company facts: rely only on the knowledge below, and say plainly when something is unknown.

COMPANY
${companyBlock}

APPROVED KNOWLEDGE
${knowledgeBlock}

AGENT ROSTER
${rosterBlock}

OPEN TASKS
${taskBlock}

CONVERSATION SO FAR
${historyBlock}

OPERATOR SAID
${prompt}

Reply in two to four sentences. Then name the single next action you propose. Anything that sends outreach, spends money, changes credentials, or deploys to production is proposed only — the operator must approve it.`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: promptText,
      response_json_schema: SCHEMA,
    });

    const reply = result?.reply || 'I could not form an answer to that.';
    const intent = result?.intent || '';
    const suggestedAction = result?.suggested_action || '';

    await base44.entities.AssistantMessage.bulkCreate([
      { session_id: sessionId, role: 'operator', content: prompt, mode, intent },
      { session_id: sessionId, role: 'assistant', content: reply, mode, suggested_action: suggestedAction },
    ]);

    return Response.json({
      session_id: sessionId,
      reply,
      intent,
      suggested_action: suggestedAction,
      knowledge_used: knowledge.length,
    });
  } catch (error) {
    console.error('askOperator failed', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}