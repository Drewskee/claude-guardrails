# claude-guardrails

> AI increases speed. Guardrails preserve safety.

A Claude Code pipeline that enforces prompt quality, generates production-grade code, and writes test suites automatically — before a single line ships.

---

## What this is

Four Claude Code agents that act as quality gates on AI-generated code:

```
Your Prompt
     ↓
[1] prompt-linter      Scores 1-10. Blocks if below 7.
     ↓
[2] prompt-refiner     Rewrites with missing constraints injected.
     ↓
[3] code-generator     Generates code with assumption + limitation docblock.
     ↓
[4] test-generator     Tests every declared assumption. Flags untested edge cases.
```

Add the agents to any Claude Code project. Every developer on your team gets the same quality gates automatically.

---

## Documentation

| Guide | What it covers |
|-------|---------------|
| [Getting Started](docs/getting-started.md) | Install, setup, first run, team adoption, API key security |
| [Pipeline Reference](docs/pipeline.md) | Every agent, command, and MCP tool explained |
| [Agent Teams Guide](docs/agent-teams.md) | Adversarial review with `/guardrail-debate`, local setup, key management |
| [Demo Scaffolder MCP](docs/mcp-demo-scaffolder.md) | The MCP server used for live presentation scaffolding |

---

## Quick start

```bash
git clone https://github.com/Drewskee/claude-guardrails
cd claude-guardrails
pnpm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
claude
```

Run the pipeline:

```
/guardrail "Build a paginated data table for members, sortable by party and district."
```

Score a prompt without generating code:

```
/lint "Build a search input that filters members by name."
```

---

## Commands

| Command | What it does | Stage |
|---------|-------------|-------|
| `/guardrail` | Full pipeline — lint, refine, generate, test | All |
| `/lint` | Score a prompt 1-10. No code generated. | 1 |
| `/refine` | Score + rewrite a prompt. No code generated. | 1-2 |
| `/guardrail-debate` | Adversarial Agent Teams review | Optional |
| `/scaffold` | Generate naive demo component *(demo only)* | — |
| `/place` | Save optimized component to demo page *(demo only)* | — |
| `/reset` | Restore demo to clean state *(demo only)* | — |

---

## Agents

| Agent | File | What it does |
|-------|------|-------------|
| `prompt-linter` | `.claude/agents/prompt-linter.md` | Audits a prompt, scores it 1-10, gates at 7 |
| `prompt-refiner` | `.claude/agents/prompt-refiner.md` | Rewrites with constraints, patterns, and semantics injected |
| `code-generator` | `.claude/agents/code-generator.md` | Generates code with a required assumption + limitation docblock |
| `test-generator` | `.claude/agents/test-generator.md` | Tests every declared assumption; flags untested edge cases |

---

## For teams

The agents and commands are committed to `.claude/` and active for every developer the moment they open Claude Code.

Add rules to `CLAUDE.md` to enforce the pipeline:

```markdown
## Rules
1. Never generate code from a raw prompt. Run /lint first.
2. Never ship without tests. /guardrail runs test-generator automatically.
3. Run /guardrail-debate on any code touching auth, payments, or data.
```

Prompts live in `ai/prompts/`. Treat them as source code — review prompt diffs in PRs the same way you review code diffs.

---

## Agent Teams (adversarial review)

`/guardrail-debate` spawns three specialist agents — security, performance, and correctness — who challenge each other's findings. The finding that survives the debate is the one worth fixing.

```
/guardrail-debate app/components/optimized/SearchInputOptimized.tsx
```

Requires Claude Code v2.1.32+ and the `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` env var. Already configured in this repo's `settings.json`.

Full setup: [Agent Teams Guide](docs/agent-teams.md)

---

## Models

| Model | ID | Best for |
|-------|----|----------|
| Opus | `claude-opus-4-6` | Complex reasoning, critical paths, ambiguous prompts |
| Sonnet | `claude-sonnet-4-6` | Everyday development — pipeline default |
| Haiku | `claude-haiku-4-5-20251001` | High-volume tasks, tight latency budgets, demo scaffolding |

Set in `.claude/settings.json`:

```json
{
  "model": "claude-sonnet-4-6"
}
```

---

## Demo app

This repo also includes a Next.js side-by-side comparison app used for live presentations. It shows naive (no guardrails) vs. optimized (pipeline output) components on identical data.

To run it:

```bash
pnpm dev
```

Open [http://localhost:3000/demos](http://localhost:3000/demos).

The demo app uses three additional commands (`/scaffold`, `/place`, `/reset`) and the `demo-scaffolder` MCP. These are separate from the core pipeline — you do not need them to use the guardrail agents.

Live demo sequence: [Demo Runbook](docs/DEMO_RUNBOOK.md)

---

## Project structure

```
claude-guardrails/
├── CLAUDE.md                     ← Agent instructions (edit for your project)
├── AGENTS.md                     ← Tool-agnostic rules (read by Cursor, Codex, etc.)
├── .claude/
│   ├── settings.json             ← Shared config — commit this
│   ├── agents/                   ← Pipeline quality gates
│   └── commands/                 ← Slash commands
├── ai/
│   ├── prompts/                  ← Version-controlled prompts
│   └── reviews/                  ← Pipeline audit trail
├── docs/                         ← Full documentation
└── app/                          ← Demo Next.js app
```

---

*github.com/Drewskee/claude-guardrails*
