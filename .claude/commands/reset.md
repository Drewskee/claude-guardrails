# /reset

Reset the demo to its pre-run state. Run this before a fresh demo or rehearsal.

## Usage

```
/reset
```

## What Gets Reset

| What | Action |
|------|--------|
| `app/components/optimized/SearchInputOptimized.tsx` | Restored to placeholder |
| `app/components/optimized/DataTableOptimized.tsx` | Restored to placeholder |
| `app/components/naive/` | Restored to placeholder (keeps import valid; `/scaffold` overwrites) |
| `ai/reviews/` | All pipeline summaries deleted |
| `app/__tests__/` | All generated test files deleted |

## What Is NOT Touched

| What | Why |
|------|-----|
| `app/demos/` | Pre-built pages — structure stays intact |
| `app/data/` | Static JSON fixtures — never modified |

## The Prompt to Use in Claude Code

Paste this exactly:

---

Call the `reset_demo` MCP tool. Display each file that was reset or removed.
Confirm when the demo is ready to run again.

---

## Full Demo Cycle

```
/reset                              ← clean slate before you go on stage

/scaffold "Build a search input for members data."
→ navigate to /demos/search-input — naive component appears live

/lint "Build a search input for members data."
→ score 3-4/10 — gate catches what's missing

/refine "Build a search input for members data. [add the flagged constraints]"
→ score 8/10 — refined prompt ready to copy

/guardrail "[refined prompt]"
→ pipeline runs all 4 stages

/place "SearchInput"
→ optimized slot fills in, page hot-reloads live

/reset                              ← ready for the next rehearsal or run
```
