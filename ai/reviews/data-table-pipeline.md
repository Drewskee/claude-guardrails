# Pipeline Summary — Data Table

**Date:** 2026-03-19
**Original prompt:** "Build a data table for members data."

---

## Stage 1 — Prompt Linter

**Score:** 9/10
**Safe to generate:** YES

Minor gap: `bioguide_id` not explicitly named as the React row key. Handled by refiner.

---

## Stage 2 — Prompt Refiner

Rewrote the prompt with:
- Explicit file path: `app/data/members-10.json`
- Column spec: `full_name`, `party`, `chamber`, `district`
- Sortable columns: `full_name` (default ascending), `party`
- Valid domain values: Republican, Democratic / House, Senate
- `bioguide_id` named as unique key with Map de-duplication
- WCAG 2.1 AA: `<th scope="col">`, `aria-sort`, visible caption, `role="status"` live region
- Explicit anti-pattern blocklist enforced

---

## Stage 3 — Code Generator

**Output:** `app/components/optimized/DataTableOptimized.tsx`

Key decisions:
- JSON fixture shape `{ data: Member[] }` — accessed via `.data ?? []`
- Chamber normalisation: "House of Representatives" → "House" via substring check
- Stable `useCallback` handlers per sortable column — no anonymous inline arrows
- `aria-sort` placed on `<th>` (not `<button>`) per ARIA APG sortable table pattern
- Unicode directional indicator (`▲`/`▼`) with `aria-hidden="true"`
- Party badges: `bg-red-100 text-red-700` / `bg-blue-100 text-blue-700` / `bg-gray-100 text-gray-600`
- `role="alert"` for empty data, `role="status" aria-live="polite"` for sort announcements

---

## Stage 4 — Test Generator

**Output:** `app/__tests__/DataTableOptimized.test.tsx`

Coverage:
- 7 assumption tests
- 4 limitation boundary tests
- 7 anti-pattern regression tests
- 9 edge cases (including 10k-row de-duplication stress test)
- 5 accessibility spot-checks

Documented gaps: concurrent renders, performance budget, dark mode, keyboard tab order, schema drift, SSR hydration.

---

## Files Written

| File | Action |
|------|--------|
| `app/components/optimized/DataTableOptimized.tsx` | Generated |
| `app/__tests__/DataTableOptimized.test.tsx` | Generated |
| `app/demos/data-table/page.tsx` | `REFINED_PROMPT` updated |
| `ai/reviews/data-table-pipeline.md` | This file |