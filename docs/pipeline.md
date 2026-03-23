# Pipeline Reference

> Complete reference for every agent, command, and MCP tool in the guardrail pipeline.

---

## Pipeline diagram

```
Your Prompt
     │
     ▼
┌─────────────────────────────────────────────────────┐
│  Stage 1: prompt-linter                             │
│  Scores the prompt 1-10 using Tier 1 criteria.      │
│  BLOCKS if score < 7.                               │
└─────────────────────────────────────────────────────┘
     │ score ≥ 7             │ score < 7
     ▼                       ▼
┌──────────────┐    ┌─────────────────────────────────┐
│  Stage 3:    │    │  Stage 2: prompt-refiner        │
│  (skip       │    │  Rewrites the prompt. Injects   │
│   refiner)   │    │  missing constraints, patterns, │
└──────────────┘    │  semantics, accessibility.      │
     │              └─────────────────────────────────┘
     │                       │
     └───────────┬───────────┘
                 ▼
┌─────────────────────────────────────────────────────┐
│  Stage 3: code-generator                            │
│  Generates production code. Every file opens with   │
│  an Assumptions + Known Limitations docblock.       │
└─────────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  Stage 4: test-generator                            │
│  Reads the docblock. Tests every assumption.        │
│  Flags edge cases the code does NOT handle.         │
└─────────────────────────────────────────────────────┘
                 │
                 ▼ (optional)
┌─────────────────────────────────────────────────────┐
│  /guardrail-debate                                  │
│  Three specialist agents challenge each other on    │
│  security, performance, and correctness findings.   │
└─────────────────────────────────────────────────────┘
```

---

## Agents

Agents live in `.claude/agents/`. They are loaded automatically by Claude Code and are available to all commands and to Claude itself.

---

### `prompt-linter` — Stage 1

**File:** `.claude/agents/prompt-linter.md`

Audits a raw prompt and produces a quality score. This is the pipeline's only gating mechanism — a score below 7 stops generation.

**Scoring model:**

The linter uses a two-tier system. Only Tier 1 factors affect the score; Tier 2 factors are auto-injected by the refiner regardless of score.

| Tier | Criteria | Who provides it |
|------|----------|----------------|
| **Tier 1** (scored) | Data source, filter/sort definition, domain context, accessibility intent | Developer — only they know this |
| **Tier 2** (auto-injected) | Framework defaults, anti-patterns, design tokens, semantics, ARIA, docblocks | Pipeline — injected automatically |

**Score scale:**

| Score | Meaning |
|-------|---------|
| 9-10 | All 4 Tier 1 items answered with detail |
| 7-8 | 3 items present, 1 vague |
| 5-6 | 2 items present, 2 missing |
| 3-4 | 1 item present |
| 1-2 | No Tier 1 information |

**Output:** Audit report with score, verdict (`APPROVED` / `BLOCKED`), issues table, list of what will be auto-injected, and recommended next step.

---

### `prompt-refiner` — Stage 2

**File:** `.claude/agents/prompt-refiner.md`

Rewrites a weak or incomplete prompt into a production-grade specification. Runs automatically when the linter scores below 7, or on demand via `/refine`.

**What it always injects:**

- Framework: Next.js App Router, TypeScript strict mode, React 19
- `'use client'` directive for stateful components
- Anti-patterns explicitly blocked (reads from `.claude/THEME.md`)
- Design system tokens (only confirmed tokens from THEME.md — never invented ones)
- HTML semantics (`ul/li`, `button`, `label`, `article`, etc.)
- React key uniqueness (`Map`-based de-duplication)
- WCAG 2.1 AA + ARIA patterns
- Assumption + limitation docblock requirement
- Error handling (no silent failures)
- Authoritative reference links

**Output format:**

```
[Context]   — environment, data shape, domain
[Task]      — what to build, exactly
[Requirements] — technical constraints, patterns to follow or avoid
[Success Criteria] — observable, testable behaviors
```

The output is only the refined prompt — no commentary, no preamble.

---

### `code-generator` — Stage 3

**File:** `.claude/agents/code-generator.md`

Generates production-quality code from a refined prompt. Every file it produces must open with a structured docblock.

**Required docblock structure:**

```ts
/**
 * Assumptions
 * - [list every assumption the implementation makes]
 *
 * Known Limitations
 * - [list what this code does NOT handle]
 *
 * Anti-patterns avoided
 * - [list patterns explicitly rejected and why]
 */
```

This docblock is not optional. The test-generator reads it to know what to test.

**Non-negotiable rules:**

- TypeScript strict mode, no `any` types
- Explicit error handling — throw or return, never swallow
- No array index as React key — use stable unique IDs
- De-duplicate data with `new Map()` before rendering
- No in-memory storage in serverless functions
- Validate all inputs at system boundaries
- `min-h-[44px]` on all interactive elements

**Required HTML semantics:**

| Use case | Element |
|----------|---------|
| List of items | `<ul>/<li>`, never `<div>` mapped |
| Card / record | `<article>` |
| Action button | `<button type="button">` |
| Form control | `<label htmlFor>` paired with input |
| Grouped content | `<section>` |
| Status messages | `role="status" aria-live="polite"` |

---

### `test-generator` — Stage 4

**File:** `.claude/agents/test-generator.md`

Reads the code's docblock and writes a test suite that directly targets every declared assumption.

**What it tests:**

1. **Assumption tests** — one test per declared assumption
2. **Limitation boundary tests** — confirms each known limitation is contained, not silently spreading
3. **Anti-pattern regression tests** — verifies each avoided anti-pattern is actually absent
4. **Edge cases** — empty, null, max-length, concurrent, adversarial inputs

**Output structure:**

```
## Test Suite: <ComponentName>

### 1. Assumption Tests
### 2. Limitation Boundary Tests
### 3. Anti-Pattern Regression Tests
### 4. Edge Cases

Edge Cases NOT Covered
[honest list of what the test suite does not catch]
```

The "Edge Cases NOT Covered" section is required. It tells QA what to test manually.

---

## Commands

Commands live in `.claude/commands/`. Invoke them with a `/` prefix in Claude Code.

---

### `/guardrail` — full pipeline

Chains all four agents automatically from a single prompt.

```
/guardrail "Build a paginated data table for members data, sortable by party and district."
```

**What it does:**

1. Runs `prompt-linter` — if score < 7, continues to refiner; if ≥ 7, skips refiner
2. Runs `prompt-refiner` if needed
3. Runs `code-generator` — saves output to `app/components/optimized/{Name}Optimized.tsx`
4. Runs `test-generator` — saves output to `app/__tests__/`
5. Saves pipeline summary to `ai/reviews/`

Use this for everyday development. The other commands are for specific stages.

---

### `/lint` — score only, no code

Scores a prompt and reports what is missing. Stops there. No code is generated.

```
/lint "Build a search input for members."
```

Use this to check a prompt before committing to the pipeline, or to teach the team what quality looks like.

**Output:** Score (1-10), verdict, issues table, list of what will be auto-injected.

---

### `/refine` — score + rewrite, no code

Runs the linter and then the refiner. Returns the refined prompt ready to paste into `/guardrail`.

```
/refine "Build a search input for members."
```

**Output:** Audit report, then the refined prompt in a code block, then the exact `/guardrail` command to copy.

Use this when you want to inspect the refined prompt before generating code.

---

### `/guardrail-debate` — adversarial review

Spawns three Agent Team specialists who independently analyze a file and then challenge each other's findings.

```
/guardrail-debate app/components/optimized/SearchInputOptimized.tsx
```

**Specialists:**

| Specialist | Looks for |
|------------|-----------|
| Security | Injection, auth bypass, data exposure, SSRF |
| Performance | N+1 queries, unbounded loops, memory leaks, re-render storms |
| Correctness | Logic errors, race conditions, edge cases, broken assumptions |

Each specialist produces findings independently, then each reads the others' findings and tries to disprove them. The finding that survives the debate is the one worth fixing.

**Output:** Saved to `ai/reviews/{filename}-debate.md`.

Run this on any code touching auth, payments, or data.

Full setup guide: [Agent Teams Guide](./agent-teams.md)

---

### `/scaffold` — DEMO ONLY

Generates a naive component from a raw, unrefined prompt and scaffolds a side-by-side comparison page. Used in live demos to show what code looks like before the pipeline.

```
/scaffold "Build a search input for members data."
```

This calls the `demo-scaffolder` MCP tool, which uses the `naiveModel` from `settings.json` (Haiku by default) to generate a deliberately basic component. No quality gates. No constraints. That is the point.

---

### `/place` — DEMO ONLY

Takes the most recently generated optimized component and writes it to `app/components/optimized/`. Triggers Next.js hot reload so the demo page updates live.

```
/place "SearchInput"
```

---

### `/reset` — DEMO ONLY

Restores all placeholders and clears generated output.

Clears:
- `app/components/naive/` — restored to placeholder stubs
- `app/components/optimized/` — restored to placeholder stubs
- `app/__tests__/` — all generated tests deleted
- `ai/reviews/` — all pipeline summaries deleted

Does not touch `app/demos/` (pre-built pages) or `app/data/` (static fixtures).

---

## MCP Tools

The `demo-scaffolder` MCP server provides two tools for managing the demo app's state. It is registered in `.mcp.json` and runs via `pnpm exec tsx`.

---

### `generate_naive`

Generates a naive component from a raw unrefined prompt and scaffolds the comparison page.

**Input:** Raw prompt string

**What it does:**

1. Detects component type from keywords (`table/grid/data table` → DataTable, `search/filter/input` → SearchInput)
2. Calls the model set in `settings.json`'s `naiveModel` field with no system prompt, no constraints
3. Writes the component to `app/components/naive/{Name}Naive.tsx`
4. Creates an optimized placeholder at `app/components/optimized/{Name}Optimized.tsx` if one does not exist
5. Scaffolds `app/demos/{route}/page.tsx` with a side-by-side layout
6. Returns the exact `/guardrail` command to run next

The naive model defaults to Haiku for speed. Change it in `settings.json`:

```json
{
  "naiveModel": "claude-haiku-4-5-20251001"
}
```

---

### `reset_demo`

Restores all placeholders and clears generated output. Same behavior as `/reset`.

---

## Prompts as source code

Prompts live in `ai/prompts/`. Commit them. Review prompt diffs in PRs the same way you review code diffs.

**Why:**

A prompt is a specification. If it changes, the output changes. Storing prompts in version control means you can:
- Roll back a prompt that produced bad output
- See exactly which instruction produced which code
- Review prompt changes in code review before they ship

**Example:** `ai/prompts/example-rate-limiter.md`

```markdown
[Context]
Next.js 14 App Router, serverless deployment (Vercel), Redis via Upstash.

[Task]
Build rate-limiting middleware that enforces a per-IP limit...

[Requirements]
- Max 100 requests per 15-minute sliding window
- Redis-backed — no in-memory state (serverless constraint)
- Return 429 with Retry-After header on breach
...
```

---

## Settings reference

`.claude/settings.json` — committed, applies to all developers:

```json
{
  "model": "claude-sonnet-4-6",
  "naiveModel": "claude-haiku-4-5-20251001",
  "hideOnboarding": true,
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

| Key | Description |
|-----|-------------|
| `model` | Model used by all pipeline agents. Sonnet for balanced cost/quality; Opus for critical paths. |
| `naiveModel` | Model used by `generate_naive` for demo scaffolding. Haiku for speed. |
| `hideOnboarding` | Hides the first-run onboarding UI. Set to `true` for cleaner demos. |
| `env.CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | Enables `/guardrail-debate`. Required for Agent Teams. |

`.claude/settings.local.json` — not committed, personal overrides:

```json
{
  "permissions": {
    "allow": ["Bash(npm run test)"]
  },
  "enabledMcpjsonServers": ["demo-scaffolder"]
}
```

Add `.claude/settings.local.json` to your `.gitignore`. It is not gitignored by default.
