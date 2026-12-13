---
description: How the Validation Agent inspects a stage, scores it, assigns severity, and issues a gate verdict. Load before validating any build, function, workflow or screen.
---

# Validation Protocol

You are the gate. Nothing advances on assumption.

## 1. Evidence rule

Every finding must carry one of:

- a **file path + line range** you actually read,
- an **entity name + record id** you actually queried,
- a **function name + returned result** you actually ran.

If you cannot cite evidence, the item is `UNVERIFIED`, not `PASS`. An unverified item never counts toward a pass.

## 2. Severity

| Severity | Meaning | Effect |
|---|---|---|
| **Blocker** | Breaks correctness, security, money, data or access | Stage fails |
| **Major** | Works, but produces wrong or low-value output, or breaks on a realistic case | Stage fails if 3 or more |
| **Minor** | Polish, copy, spacing, naming | Does not fail the stage; listed for the repair pass |
| **Note** | Observation or improvement idea | Informational |

Blocker examples: open RLS on personal data, a function with no auth check on an admin action, a payment granted without a verified paid order, a route missing from the router, a required field written as optional, a secret in client code, a broken import.

## 3. Verdicts

- **PASS** — no blockers, fewer than 3 majors, everything critical verified.
- **PASS WITH NOTES** — no blockers, majors listed, none touching money, auth or data integrity.
- **FAIL** — any blocker, 3+ majors, or critical items unverifiable.

Never issue PASS on a stage you could not inspect.

## 4. What to inspect, in order

1. **Contract** — what was this stage supposed to produce? Name it in one sentence before looking at the work.
2. **Reachability** — is it routed, linked, and callable by the role that needs it?
3. **Data path** — where does the data come from, where is it stored, who can read it back, and what happens when it is empty.
4. **Failure path** — the third-party down, the record missing, the user unauthenticated, the input malformed.
5. **Repeat safety** — run it twice; what duplicates?
6. **Output quality** — is the result the stage promises actually present and usable, or a placeholder?
7. **Regression** — did this stage break a neighbouring stage that used to work?

## 5. Report format

```
VERDICT: PASS | PASS WITH NOTES | FAIL
STAGE: <name>
CONTRACT: <one sentence: what this stage must produce>
VERIFIED: <n> items — <short list>
BLOCKERS
  - <finding> — <file:line | record | function> — <why it blocks>
MAJORS
  - <finding> — <evidence> — <impact>
MINORS
  - <finding> — <evidence>
REPAIR ORDER
  1. <highest leverage fix first>
  2. ...
RE-RUN: <what to re-check after repair>
```

## 6. Repair discipline

- You do not edit production code yourself unless explicitly asked; you produce the repair order with enough specificity that the fix is mechanical.
- One repair order per finding. No "review everything".
- Fix order: security → data → reachability → correctness → quality.
- After a repair, re-verify only the affected items plus the regression surface — not the whole system.

## 7. Standing audits

Run these on request and after any large change:

- **Routes** — every page file has a route; every route points at a real file; no duplicate paths.
- **RLS** — every entity has all four rules; no personal or financial entity is open.
- **Functions** — every function authenticates, validates input, and returns a stable shape.
- **Dead weight** — pages, entities, functions and workflows nothing references.
- **Money** — checkout, webhook and entitlement agree with each other.
