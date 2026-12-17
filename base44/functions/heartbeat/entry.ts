import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { dispatch } from '../../shared/generation.ts';
import { withTimeout } from '../../shared/resilience.ts';
import { classifyError } from '../../shared/errorClassifier.ts';

// Queue limits. A worker holds a job on a lease; dispatch is killed before the
// lease expires so a job can never hang the queue or be stolen mid-run.
const LEASE_MS = 8 * 60 * 1000;
const JOB_TIMEOUT_MS = 7 * 60 * 1000;
const MAX_ATTEMPTS = 3;

// 5-Minute Heartbeat — processes due GenerationJob queue entries.
// Dispatches each job by job_type to the shared generation engine, which runs the
// AI work, persists results, enqueues the next phase, and writes a receipt.
// Queue mechanics: idempotency, max retries, exponential backoff, dead-letter queue.
// Production locks: never bypasses gates for domain purchase, DNS, deploy, paid media, messaging, payments, secrets.

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;

    const now = new Date();
    const nowIso = now.toISOString();

    // Reclaim orphaned "running" jobs (crashed mid-execution) older than 10
    // minutes — reset them to "queued" so the heartbeat retries them instead
    // of leaving them stuck forever.
    // Lease-based reclaim: ONLY jobs whose lease has expired are eligible.
    // A live job (lease still in the future) is never stolen from its worker.
    const legacyCutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const stuck = await sr.entities.GenerationJob.filter({ status: "running" }, "-created_date", 20).catch(() => []);
    for (const j of stuck || []) {
      if (j.lease_owner === "inline_sync") continue; // synchronous work, not a queued job
      const leaseExpired = j.lease_expires_at && j.lease_expires_at < nowIso;
      const legacyStale = !j.lease_expires_at && j.updated_date && j.updated_date < legacyCutoff;
      if (leaseExpired || legacyStale) {
        await sr.entities.GenerationJob.update(j.id, {
          status: "queued",
          lease_owner: "",
          lease_expires_at: "",
          error: "reclaimed from expired lease",
        }).catch(() => {});
      }
    }

    // Find queued jobs that are due (next_attempt_at is null or in the past)
    const queuedJobs = await sr.entities.GenerationJob.filter({ status: "queued" }, "-created_date", 50);

    let processed = 0;
    let completed = 0;
    let failed = 0;
    let deadLettered = 0;
    const maxAttempts = 3;

    for (const job of queuedJobs) {
      // Skip jobs not yet due
      if (job.next_attempt_at && new Date(job.next_attempt_at) > now) continue;

      processed++;
      const attempt = (job.attempt_count || 0) + 1;

      const workerId = `${nowIso}:${Math.random().toString(36).slice(2, 10)}`;

      try {
        // Atomic claim: stamp the lease, then confirm we still own it. If another
        // worker claimed the same job, we skip instead of running it twice.
        await sr.entities.GenerationJob.update(job.id, {
          status: "running",
          attempt_count: attempt,
          started_at: nowIso,
          lease_owner: workerId,
          lease_expires_at: new Date(Date.now() + LEASE_MS).toISOString(),
        });
        const claim = await sr.entities.GenerationJob.get(job.id).catch(() => null);
        if (!claim || claim.lease_owner !== workerId) continue;

        // Execute the work under a hard timeout so one job cannot stall the queue.
        const result = await withTimeout(() => dispatch(job, base44), JOB_TIMEOUT_MS, `job:${job.job_type}`);

        // Mark complete and store a trimmed output summary
        await sr.entities.GenerationJob.update(job.id, {
          status: "complete",
          error: "",
          error_class: "",
          finished_at: new Date().toISOString(),
          lease_owner: "",
          lease_expires_at: "",
          output_ref: JSON.stringify(result).slice(0, 2000),
        });
        completed++;
      } catch (e) {
        // Classify the failure so self-heal knows whether to retry or escalate.
        const classified = classifyError(e);
        const errMsg = `${classified.class}: ${String(classified.message).slice(0, 480)}`;
        console.error(`[heartbeat] job ${job.id} (${job.job_type}) attempt ${attempt} failed: ${errMsg}`);

        if (attempt >= maxAttempts || attempt >= MAX_ATTEMPTS) {
          // Dead-letter after max retries
          await sr.entities.GenerationJob.update(job.id, {
            status: "dead_letter",
            error: errMsg,
            error_class: classified.class,
            dead_lettered_at: new Date().toISOString(),
            finished_at: new Date().toISOString(),
            lease_owner: "",
            lease_expires_at: "",
          });
          deadLettered++;
          await sr.entities.Receipt.create({
            agent_or_workflow: "5min_heartbeat",
            action: `process_${job.job_type || "job"}`,
            entity_type: "GenerationJob",
            entity_id: job.id,
            status: "escalated",
            warnings: `Dead-lettered after ${attempt} attempts: ${errMsg}`,
          });
        } else {
          // Exponential backoff: 2^attempt minutes (2, 4, 8)
          const backoffMinutes = Math.pow(2, attempt);
          const nextAttempt = new Date(Date.now() + backoffMinutes * 60000).toISOString();
          await sr.entities.GenerationJob.update(job.id, {
            status: "queued",
            attempt_count: attempt,
            next_attempt_at: nextAttempt,
            error: errMsg,
            error_class: classified.class,
            lease_owner: "",
            lease_expires_at: "",
          });
          failed++;
          await sr.entities.Receipt.create({
            agent_or_workflow: "5min_heartbeat",
            action: `process_${job.job_type || "job"}`,
            entity_type: "GenerationJob",
            entity_id: job.id,
            status: "failed",
            warnings: `Attempt ${attempt} failed, retrying at ${nextAttempt}: ${errMsg}`,
          });
        }
      }
    }

    return Response.json({
      processed,
      completed,
      failed,
      deadLettered,
      timestamp: nowIso,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}