---
description: Strict backend standards for functions, entities, RLS, secrets, payments, workflows and data contracts. Load before writing, reviewing or validating any backend code.
---

# Backend Standards (strict)

These are gates, not preferences. A violation of a **Blocker** rule fails the stage.

## 1. Function contract

Every backend function in `base44/functions/<name>/entry.ts` must satisfy all of:

1. **Auth is explicit.** Read the caller (`base44.auth.me()`), then decide: public, authenticated, or admin-only. Admin-only means an explicit role check, never "no check because the UI hides it".
2. **Input is validated before use.** Required fields checked, types coerced, enums whitelisted, string lengths bounded. Reject with `400` and a specific message naming the missing field.
3. **The response is a stable shape.** Success: `{ ok: true, ...payload }`. Failure: `{ ok: false, error: "<human readable>" }` with the right status. Never return a bare string, a raw third-party response, or a stack trace.
4. **Errors are logged, not swallowed.** Log the function name, the failing step, the entity or URL involved, and the error message. Never log secrets, tokens, or full personal records.
5. **Writes are idempotent** where a retry is possible (webhooks, workflows, scheduled jobs). Guard on a unique key or a status transition before creating records.
6. **No N+1 loops.** Use `filter`, `bulkCreate`, `bulkUpdate`, `updateMany`, `deleteMany`. A loop of single `create`/`update` calls over more than ~10 records is a Blocker.
7. **No secret ever leaves the server.** Secrets are read from `process.env.<NAME>` by literal name. They are never returned, logged, embedded in a URL the client sees, or written to an entity.
8. **Timeouts are bounded.** Every external fetch has a timeout and a caught failure path. A function that can hang forever is a Blocker.

## 2. Secrets

- Declared through the platform secrets flow, never hardcoded, never committed.
- One secret authenticates one service only. A key for service A is never sent to service B.
- If a secret is missing, fail closed with a clear message — do not fall back to a hardcoded default or to "skip the check".

## 3. Entities and RLS

Every entity has `rls` on **all four** operations. No entity ships open.

| Data shape | read | create | update | delete |
|---|---|---|---|---|
| Records a user owns about themselves | owner or admin | owner | owner or admin | owner or admin |
| Visitor submissions for the operator (forms, leads, audits) | submitter or admin | open | admin | admin |
| Internal team records | admin (+ `user` if the team works them) | admin | creator or admin | admin |
| Content the operator publishes | open | admin | admin | admin |
| Content users publish | open | author or admin | author or admin | author or admin |
| Personal / financial / health data | **never open** | restricted | restricted | admin |

Rules:
- Keep the admin branch in every read rule.
- Never add new values to `User.role`. If staff types are needed, use a separate User field for screens only — never in rules unless that field is locked.
- Open read only when every field is meant for the public internet.
- Field-level sensitive data (keys, tokens, bank details) does not belong on a record the browser can read at all.

## 4. Data integrity

- No base64, PDFs or blobs in entity fields. Upload to private storage, store the `file_uri`, sign on demand.
- Enums are declared with `enumColors`; a status value not in the enum is a Blocker.
- Required fields are actually required in the schema, not just in the form.
- Denormalised copies (a name on a child record) are written once at creation and refreshed deliberately, never trusted as the source of truth.
- Deleting a parent must define what happens to children — cascade in the function, or block the delete.

## 5. Payments

- Checkout is **public**. Never gate it on a signed-in user.
- Prices resolve server-side from an admin-only catalog. The client sends a product id and a bounded integer quantity only.
- Grant access only after `status === "APPROVED"` **and** `paymentStatus === "PAID"` **and** an exact decimal match of total and currency against the stored expectation.
- Access is authorised from protected purchase/entitlement records — never from a `User` field a user can edit.
- A success redirect is not proof of payment. Ever.

## 6. External calls and connectors

- Prefer a connector over a raw key. Prefer a built-in integration over a custom HTTP call.
- Every external response is checked for shape before it is trusted.
- Retries are bounded (max 2) and only for idempotent reads.
- Never route untrusted input into a recipient address, a file path, or an outbound URL.

## 7. Workflows

- A workflow step that writes must be safe to re-run.
- Waits longer than a few minutes belong in workflow `wait`, not in a function sleeping.
- A scheduled workflow must state its cadence and its failure behaviour in the name or description.

## 8. Review checklist (run in this order)

1. Who can call this, and is that checked in code?
2. What happens on empty, wrong-type, and malicious input?
3. What happens when the third-party service is down or slow?
4. What happens when this runs twice?
5. What does the caller receive on success and on failure?
6. Can any secret, token, or personal record leak out of this function?
7. Is every write batched and every read filtered server-side?
8. Does the entity's RLS match the answer to question 1?
