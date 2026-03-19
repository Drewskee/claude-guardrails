# Design System Reference

This file is the authoritative source of truth for styling in this project.
Every agent in the pipeline MUST read this file before generating or refining
any UI component prompt. Do not invent tokens. Do not reference properties
that are not listed here.

---

## CSS Custom Properties (actual globals.css)

Only these two custom properties are defined in `app/globals.css`:

| Token | Light value | Dark value (prefers-color-scheme: dark) |
|-------|------------|------------------------------------------|
| `--color-background` | `#ffffff` | `#0a0a0a` |
| `--color-foreground` | `#171717` | `#ededed` |

These are mapped via `@theme inline` in Tailwind v4 and apply at the `body` level.

**IMPORTANT:** `--color-primary`, `--color-secondary`, `--color-accent`,
`--color-muted`, and `--color-border` do NOT exist. Never reference them.
If generated code uses any of these, it is incorrect.

---

## Surface Pattern

All demo pages and components in this project use this layering:

| Surface | Class |
|---------|-------|
| Page background | `bg-gray-50` |
| Card / panel | `bg-white border border-gray-200 rounded-xl` |
| Input / select | `bg-white border border-gray-300 rounded-lg` |
| Hover shadow | `hover:shadow-md transition-shadow` |

Do not use `--color-background` for card or input backgrounds.
It resolves to near-black in dark mode and will make cards invisible.
Use `bg-white` for card surfaces consistently with the rest of the app.

---

## Semantic / Interactive Colors

Use Tailwind palette classes for semantic meaning. These are the approved
patterns used across this project:

| Semantic | Background | Text |
|----------|-----------|------|
| Primary action | `bg-blue-600 hover:bg-blue-700` | `text-white` |
| Destructive / error | `bg-red-100` | `text-red-700` |
| Success / confirm | `bg-green-100` | `text-green-700` |
| Neutral / muted | `bg-gray-100` | `text-gray-600` |
| Warning | `bg-amber-100` | `text-amber-700` |

Party affiliation badges (specific to the members data demo):

| Party | Badge classes |
|-------|--------------|
| Republican | `bg-red-100 text-red-700` |
| Democratic | `bg-blue-100 text-blue-700` |
| Independent / other | `bg-gray-100 text-gray-600` |

---

## Typography Scale

| Role | Classes |
|------|---------|
| Page heading | `text-3xl font-bold text-gray-900` |
| Section label | `text-sm font-medium text-gray-700` |
| Body / card content | `text-sm text-gray-900` |
| Secondary / metadata | `text-sm text-gray-500` |
| Caption / footnote | `text-xs text-gray-400` |
| Placeholder | `placeholder:text-gray-400` |

---

## Interactive Element Standards

- Minimum touch target height: `min-h-[44px]` on all inputs, selects, buttons
- Focus ring: `focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`
- Disabled state: `disabled:opacity-50 disabled:cursor-not-allowed`
- Transitions on interactive elements: `transition-colors` or `transition-shadow`

---

## Responsive Layout

This project targets mobile-first with a single breakpoint for most layouts:

| Viewport | Pattern |
|---------|---------|
| Default (< 640px) | Single column, full-width |
| `sm` (≥ 640px) | Two-column grid where appropriate |
| `lg` (≥ 1024px) | Used for page-level max-width only |

Page-level max-width: `max-w-[1600px] mx-auto`

---

## Accessibility Standards

Target: **WCAG 2.1 Level AA**

Required for every UI component:
- All form inputs have a `<label>` with `htmlFor` matching the input `id`
- All inputs also have `aria-label` or `aria-labelledby` for screen readers
- Result counts and status messages use `role="status"` and `aria-live="polite"`
- Lists use `role="list"` on `<ul>` and `role="listitem"` on each `<li>`
- Empty states and loading indicators are inside `aria-live` regions
- Color is never the only means of conveying information (always pair with text)

---

## Authoritative References

These are the canonical documentation sources for this stack. Read them when
in doubt — do not guess at API surface or behavior.

| Topic | URL |
|-------|-----|
| WCAG 2.1 Quick Reference | https://www.w3.org/WAI/WCAG21/quickref/ |
| ARIA Authoring Practices | https://www.w3.org/WAI/ARIA/apg/ |
| React (hooks, useMemo, useCallback) | https://react.dev/reference/react |
| Next.js App Router | https://nextjs.org/docs/app/building-your-application |
| Tailwind CSS v4 | https://tailwindcss.com/docs |
| Tailwind v4 `@theme` directive | https://tailwindcss.com/docs/theme |
| TypeScript strict mode | https://www.typescriptlang.org/tsconfig#strict |

---

## React Key Rules (duplicate key protection)

Duplicate keys cause React to silently drop or duplicate elements. This is
one of the most common runtime errors in list-rendering code and it MUST
be caught at the prompt and code-generation stage.

| Rule | Enforcement |
|------|------------|
| Never use array index as `key` | Index changes on reorder/filter — use a stable unique ID |
| Never use a field that is not guaranteed unique | Verify the field name against the actual data shape |
| Never use `Math.random()` or `Date.now()` as key | Changes on every render — defeats reconciliation |
| When the data source may have duplicate IDs | De-duplicate the array before rendering, or composite the key |
| Preferred key for members data | `bioguide_id` — BUT the fixture may contain duplicates; de-duplicate with `Map` keyed on `bioguide_id` before rendering |

De-duplication pattern (use this when the data source is untrusted):
```ts
const unique = Array.from(
  new Map(members.map((m) => [m.bioguide_id, m])).values()
)
```

---

## HTML Semantics Standards

Generated components must use semantic HTML. Divitis (using `<div>` for
everything) fails accessibility audits and makes components untestable.

| Element to use | When | Never use instead |
|----------------|------|-------------------|
| `<main>` | Top-level page content, once per page | `<div id="main">` |
| `<section>` | Thematically grouped content with a heading | `<div class="section">` |
| `<article>` | Self-contained content (member card, result item) | `<div class="card">` |
| `<ul>` / `<ol>` + `<li>` | Any list of repeated items | `<div>` mapped over an array |
| `<label>` | Every form control — linked via `htmlFor` | `<div>` next to an input |
| `<button>` | Any clickable action | `<div onClick>` or `<a>` with no `href` |
| `<a href>` | Navigation to a URL | `<button>` for page changes |
| `<header>` | Page or section header | `<div class="header">` |
| `<nav>` | Navigation landmark | `<div class="nav">` |
| `<form>` | Any group of inputs that are submitted together | `<div>` wrapping inputs |
| `<fieldset>` + `<legend>` | Grouped radio/checkbox controls | Unlabelled groups |

Additional HTML semantics rules:
- Every `<img>` must have an `alt` attribute (empty string `alt=""` for decorative images)
- Every `<table>` must have `<th scope="col|row">` headers
- Heading hierarchy must not skip levels (`h1` → `h2` → `h3`, never `h1` → `h3`)
- One `<h1>` per page
- `<button type="button">` inside a `<form>` to prevent accidental submission
- `<select>` must have a sentinel `<option value="">` as the first child

---

## Pipeline Defaults (always injected by prompt-refiner)

These constraints are automatically added to every refined prompt.
Users do not need to specify them. The linter does **not** penalize
their absence in a user prompt — they are the pipeline's responsibility.

| Default | Source |
|---------|--------|
| Next.js App Router + TypeScript strict mode | prompt-refiner Guaranteed Injections |
| `'use client'` for any stateful component | prompt-refiner Guaranteed Injections |
| Anti-pattern blocklist (phantom CSS tokens, `useEffect` for state, index-as-key, anonymous handlers) | Anti-Patterns table below |
| Surface pattern (`bg-white` cards, `bg-gray-50` page, `border-gray-200`) | Surface Pattern table above |
| HTML semantics (`ul/li`, `button`, `label htmlFor`, `article` for cards) | HTML Semantics Standards above |
| Key uniqueness — named field, `Map` de-duplication, index-as-key forbidden | React Key Rules above |
| WCAG 2.1 AA + ARIA APG patterns + `focus:ring-2` + `min-h-[44px]` touch targets | Accessibility Standards above |
| Assumption + limitation docblock (required on every generated file) | code-generator Non-Negotiable Rules |
| Error handling — every error thrown or returned, never swallowed | code-generator Non-Negotiable Rules |
| Reference links from Authoritative References table | prompt-refiner Guaranteed Injections |

---

## Anti-Patterns (always blocked)

| Pattern | Why |
|---------|-----|
| `--color-primary`, `--color-secondary`, `--color-accent`, `--color-muted`, `--color-border` | Do not exist — will silently resolve to `initial` |
| `style={{ backgroundColor: 'var(--color-background)' }}` on cards | Resolves to `#0a0a0a` in dark mode — invisible cards |
| Hardcoded hex values (`#3b82f6`, etc.) for semantic colors | Bypasses the design system, fails dark-mode contrast |
| `text-blue-500`, `bg-red-500` (500-weight for text on white) | Insufficient contrast ratio for WCAG AA |
| `useEffect` for derived/filtered state | Causes stale renders; use `useMemo` instead |
| Inline anonymous arrow functions as JSX event handlers | Breaks referential equality; use `useCallback` |
| Missing `value` prop on `<input>` | Uncontrolled input — unpredictable in tests |
| Array index as React `key` | Breaks reconciliation on filter/reorder |
| `<div onClick>` instead of `<button>` | Not keyboard-accessible, fails WCAG 2.1 SC 2.1.1 |
| `<div>` for list items instead of `<li>` | Screen readers cannot enumerate items |
| Skipped heading levels | Breaks document outline for screen readers |
