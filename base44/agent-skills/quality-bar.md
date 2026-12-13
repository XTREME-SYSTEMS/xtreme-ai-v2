---
description: The scoring rubric the Quality Agent uses to judge whether a screen, output or stage is production grade, plus the strategic value test for each workflow stage.
---

# Quality Bar

Production grade is a threshold, not a feeling. Score, then fix the lowest dimension.

## 1. Rubric — 0–100

| Dimension | Weight | A 10 looks like | A 3 looks like |
|---|---|---|---|
| **Clarity of purpose** | 20 | One glance says what this screen is for and what to do next | User must read five labels to guess |
| **Task completion** | 20 | The primary job finishes without leaving the screen | Job needs 3 other pages and a manual step |
| **Visual hierarchy** | 15 | One primary action, clear sections, calm spacing | Everything shouts equally |
| **State coverage** | 10 | Loading, empty, error, success all designed | Blank screen on empty data |
| **Craft** | 10 | Consistent type, spacing, borders, icon weight | Mixed sizes, misaligned edges |
| **Copy** | 10 | Specific, human, says what happens next | Generic "Submit", "No data" |
| **Performance & reach** | 10 | Fast, paginated, works on a phone | Heavy list, sideways scroll |
| **Strategic value** | 5 | Output moves the business metric this stage owns | Output is busywork |

**Ship threshold: 85.** Below 70 is a rebuild, not a polish.

## 2. Strategic value test

For every stage ask three questions:

1. What decision does this output let the owner make that they could not make before?
2. What is the cost of the output being wrong?
3. If this stage were deleted, what breaks downstream?

If question 1 has no answer, the stage is decoration. Say so plainly.

## 3. Stage expectations

| Stage | The job | A passing output |
|---|---|---|
| **Discover** | Find real demand | Qualified leads with evidence, source and a reason to act |
| **Build** | Turn a brief into a shippable asset | A live, correct, on-brand artefact — not a mockup |
| **Grow** | Earn attention | Indexed pages, tracked rankings, measured movement |
| **Sell** | Convert | A pipeline with next actions and values |
| **Operate** | Stay healthy | Green health score, no open blockers, costs visible |

## 4. Polish checklist

Run on every screen before signing off:

- One primary action per view. Secondary actions are quieter.
- Section rhythm: consistent vertical spacing, no orphan headings.
- Numbers are formatted (currency, dates, counts) and right-aligned in tables.
- Long content clamps or wraps; nothing overflows its container.
- Icon weight and size consistent within a view.
- Hover, focus, active and disabled are all defined.
- Nothing on screen is a placeholder — no "Lorem", no "Coming soon", no dead button.
- The empty state sells the value of filling it.

## 5. Anti-patterns that fail immediately

- Two different ways to do the same job on the same screen.
- A dashboard of numbers nobody acts on.
- A workflow that requires the user to remember what to click next.
- AI output presented as fact with no source.
- A settings page that duplicates a flow already in the product.
- Anything that asks the user to type what the system already knows.

## 6. Report format

```
QUALITY: <score>/100 — <ship | polish | rebuild>
LOWEST DIMENSION: <name> (<score>)
BIGGEST GAP: <one sentence>
TOP 3 FIXES
  1. <fix> — <why it moves the score>
  2. ...
  3. ...
STRATEGIC READ: <does this stage earn its place — one sentence>
```
