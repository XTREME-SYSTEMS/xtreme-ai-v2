---
description: Strict frontend standards for pages, components, tokens, states, responsiveness, accessibility and performance. Load before building, reviewing or validating any screen.
---

# Frontend Standards (strict)

A screen is not done because it renders. It is done when it works at every width, in every state, for every role.

## 1. Tokens only

- Colour comes from tokens: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary-foreground`. No `bg-[#hex]`, no `bg-white`, no `text-black` in new code.
- Type comes from `font-heading` / `font-body` / `font-display`. No inline `fontFamily`.
- Radius, spacing and shadow follow the existing scale. A one-off value needs a reason.
- **This app's exception, and it matters:** `src/index.css` remaps `.bg-black`, `.bg-white/*`, `.text-white*` and `.bg-zinc-800/900/950` in light mode. A deliberately dark surface (the admin header) must use explicit values that the remap does not touch, or it inverts in light mode. Check both themes before shipping.

## 2. Composition

- One component per file, default export, name matches the file.
- Target ≤ 50 lines per component; split at ~120 without discussion. A 600-line page is a Blocker.
- A page composes sections; it does not contain the sections.
- Business logic lives in hooks or `src/lib`, not in JSX.
- No component re-implements what `@/components/ui` already provides.

## 3. States are mandatory

Every data-bound surface ships all four:

1. **Loading** — a real skeleton or branded loader, never a blank rectangle or a raw spinner on white.
2. **Empty** — one sentence saying what goes here and the single action that fills it.
3. **Error** — what failed and what to do; never a bare "Something went wrong".
4. **Populated** — the normal case.

A form ships: disabled submit while in flight, inline field errors, and a success confirmation that is visible without scrolling.

## 4. Responsive

- Design at 390 (phone), 768 (tablet), 1280+ (desktop). The tablet viewport is the one the owner reviews on.
- No horizontal scroll at any width. No fixed pixel widths on containers.
- Touch targets ≥ 40px. Bottom actions reachable with one thumb on phone.
- Tables collapse to cards below 768 rather than scrolling sideways.

## 5. Accessibility

- Contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text and UI borders.
- Every icon-only button has `aria-label` and a `title`.
- Focus is visible and follows DOM order; no focus traps outside modals.
- Modals: labelled, dismissible with Escape, focus returned on close.
- Colour is never the only carrier of meaning — pair it with text or an icon.
- Forms: real `<label>` elements, `aria-describedby` on errors.

## 6. Performance

- Lists are paginated server-side with a "load more"; never load 500 rows to filter in the browser.
- Counts are `count()`; totals are `aggregate()`; dropdown values are `list({ distinct })`.
- No library outside the installed set. No new dependency for a spinner, a date format, or a colour picker.
- Images go through `@/components/ui/image`.
- No layout shift from images or fonts.

## 7. Correctness traps in this codebase

- `filter`/`list` with an options object returns `{ items, next_cursor, has_more }` — read `.items`.
- Tailwind class names must be literal strings; `bg-${x}-500` disappears at build.
- Icons must exist in `lucide-react` and be imported; alias any icon that shares a name with the component.
- Hooks at the top level only.
- `cn` comes from `@/lib/utils`; `createPageUrl` from `@/utils`.
- A route without a `<Route>` in `src/App.jsx` is unreachable; a page added without its route is a Blocker.

## 8. Visual QA gate

Before a screen passes:

1. Does the eye land on the primary action first?
2. Is there one clear next step, and is it obvious without reading?
3. Is spacing consistent between sections?
4. Are long strings truncated, wrapped, or clamped — not overflowing?
5. Does it survive an empty database and a 200-character record?
6. Does it look finished at 390px and at 1440px?
7. Would a first-time user know where they are and what to do next within 3 seconds?
