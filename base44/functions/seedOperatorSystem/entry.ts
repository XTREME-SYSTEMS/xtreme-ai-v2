import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Dependency-ordered roadmap. Phase N may not start until the phases it
// depends on are done.
const PHASES = [
  {
    number: 1,
    name: 'Scope and inventory',
    objective: 'Know exactly what already exists before adding anything.',
    workstreams: ['Route and page inventory', 'Entity and function inventory', 'Workflow contracts', 'Duplicate detection'],
    depends_on: [],
    exit_criteria: ['Every route, entity, function and workflow is listed', 'Reusable pieces are named', 'Nothing is rebuilt that already works'],
  },
  {
    number: 2,
    name: 'Identity, access and audit',
    objective: 'Every record and action has an owner and a trace.',
    workstreams: ['Roles and admin policy', 'Row-level security on all new entities', 'Audit trail', 'Secret handling'],
    depends_on: [1],
    exit_criteria: ['No entity is readable by any signed-up stranger', 'Destructive actions are logged', 'Approval gates exist for spend, outreach and deploy'],
  },
  {
    number: 3,
    name: 'Shared knowledge core',
    objective: 'One approved company brain that every agent reads from.',
    workstreams: ['Company ingestion', 'Knowledge entries with provenance', 'Approval gate', 'Industry knowledge'],
    depends_on: [2],
    exit_criteria: ['A company can be ingested end to end', 'Entries carry sources and confidence', 'Only approved entries reach the assistant'],
  },
  {
    number: 4,
    name: 'Voice and agent orchestration',
    objective: 'Run the business hands-free, with chat and touch parity.',
    workstreams: ['Voice console', 'Assistant memory', 'Agent roster and handoffs', 'Proposed versus executed actions'],
    depends_on: [3],
    exit_criteria: ['A spoken request returns a grounded answer', 'Every voice action has a typed fallback', 'Actions requiring approval are never auto-run'],
  },
  {
    number: 5,
    name: 'Integrations and outreach',
    objective: 'Reach prospects across email, SMS and voice, on the record.',
    workstreams: ['Prospect discovery', 'Outreach drafts and approval', 'Follow-up sequences', 'Google Workspace sync', 'Messaging channels'],
    depends_on: [4],
    exit_criteria: ['Approved outreach sends and is logged', 'Follow-ups stop on reply', 'Channel credentials are verified before use'],
  },
  {
    number: 6,
    name: 'Build and deploy pipeline',
    objective: 'A minimal goal becomes a validated, deployed build.',
    workstreams: ['Prompt transformer', 'Research, benchmark and simulation', 'Validation and guardrails', 'Sandbox build', 'Vercel and AWS deploy'],
    depends_on: [3],
    exit_criteria: ['Goal to builder documents runs end to end', 'Sandbox build passes validation before packaging', 'Deploy requires explicit approval'],
  },
  {
    number: 7,
    name: 'Cloud browser control',
    objective: 'Agents can operate real websites under supervision.',
    workstreams: ['Session provisioning', 'Supervised actions', 'Evidence capture', 'Kill switch'],
    depends_on: [4],
    exit_criteria: ['A task runs in a browser and reports back', 'Risky actions pause for approval', 'Every session is recorded'],
  },
  {
    number: 8,
    name: 'Mobile, audit and launch',
    objective: 'Phone-first, audited, and production ready.',
    workstreams: ['Phone and tablet pass', 'System audit and refactor', 'Compile and validation gates', 'Rollout and rollback'],
    depends_on: [5, 6, 7],
    exit_criteria: ['Core flows verified at phone and tablet width', 'Existing build pipeline still passes', 'Rollback is documented'],
  },
];

const AGENTS = [
  { name: 'Ops Dispatcher', slug: 'ops-dispatcher', role: 'Owns the task list and routes work to the right agent', cadence: 'ON EVERY TICK, PLUS 06:00 SWEEP', tone: 'amber' },
  { name: 'Hunter', slug: 'hunter', role: 'Discovers new prospects and properties', cadence: 'DISCOVER · EVERY 15 MIN', tone: 'blue' },
  { name: 'Qualifier', slug: 'qualifier', role: 'Scores and filters prospects before they reach the operator', cadence: 'QUALIFY · CONTINUOUS', tone: 'blue' },
  { name: 'Estimator', slug: 'estimator', role: 'Turns scope into a quantity take-off', cadence: 'TAKE-OFF · ON DEMAND', tone: 'amber' },
  { name: 'Price', slug: 'price', role: 'Keeps pricing current against the market', cadence: 'DAILY 07:00 REFRESH', tone: 'blue' },
  { name: 'Bid Writer', slug: 'bid-writer', role: 'Writes the bid package from the take-off', cadence: 'BID · ON DEMAND', tone: 'blue' },
  { name: 'Bid Runner', slug: 'bid-runner', role: 'Submits approved bids and tracks the result', cadence: 'SUBMIT · ON APPROVAL', tone: 'amber' },
  { name: 'Outreach', slug: 'outreach', role: 'Sends approved outreach within the daily cap', cadence: 'EMAIL · HOURLY WITHIN THE CAP', tone: 'amber' },
  { name: 'Eden Skye', slug: 'eden-skye', role: 'The voice of the operator — answers and takes requests', cadence: 'VOICE · ALWAYS ON', tone: 'emerald' },
  { name: 'Brand', slug: 'brand', role: 'Publishes content and keeps the brand consistent', cadence: 'PUBLISH · WEEKLY', tone: 'amber' },
  { name: 'Guardian', slug: 'guardian', role: 'Proves the system works and flags regressions', cadence: 'PROVE · DAILY 18:00', tone: 'amber' },
  { name: 'Scribe', slug: 'scribe', role: 'Records decisions, conversations and knowledge', cadence: 'RECORD · CONTINUOUS', tone: 'blue' },
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const [phaseCount, agentCount] = await Promise.all([
      base44.entities.SystemPhase.count(),
      base44.entities.AgentRoster.count(),
    ]);

    let phasesCreated = 0;
    let agentsCreated = 0;

    if (!phaseCount) {
      const rows = PHASES.map((p, i) => ({ ...p, order: i + 1, status: p.number === 1 ? 'ready' : 'blocked' }));
      const created = await base44.entities.SystemPhase.bulkCreate(rows);
      phasesCreated = created.length;
    }

    if (!agentCount) {
      const rows = AGENTS.map((a, i) => ({ ...a, order: i + 1, certified: true }));
      const created = await base44.entities.AgentRoster.bulkCreate(rows);
      agentsCreated = created.length;
    }

    return Response.json({ phases_created: phasesCreated, agents_created: agentsCreated });
  } catch (error) {
    console.error('seedOperatorSystem failed', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}