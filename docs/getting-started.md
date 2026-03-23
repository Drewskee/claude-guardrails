# Getting Started

> A four-stage Claude Code pipeline that enforces prompt quality, generates production-grade code, and writes test suites automatically — before a single line ships.

---

## What is this repo?

Two things packaged together:

| | What it is | Who needs it |
|---|---|---|
| **Core Pipeline** | Four Claude Code agents + commands that gate and improve AI-generated code | Every developer on your team |
| **Demo App** | A Next.js side-by-side comparison app used for live presentations | Presenters only |

If you are adopting this for your team, you need the pipeline. The demo app is optional.

---

## Choose your path

### Path A — I just want the pipeline

Copy these into your existing project:

```
.claude/
├── agents/
│   ├── prompt-linter.md
│   ├── prompt-refiner.md
│   ├── code-generator.md
│   └── test-generator.md
└── commands/
    ├── guardrail.md
    ├── guardrail-debate.md
    ├── lint.md
    └── refine.md
ai/
├── prompts/     ← version-controlled prompts (add your own)
└── reviews/     ← pipeline audit trail (gitignore or commit — your call)
CLAUDE.md        ← update to reference your project's rules
AGENTS.md        ← update with your framework/stack instructions
```

Skip everything in `app/`, `.claude/commands/scaffold.md`, `place.md`, `reset.md`, and `.claude/mcp/`.

Minimum working setup:
1. Copy `.claude/agents/` and `.claude/commands/guardrail.md` into your repo
2. Add an `ANTHROPIC_API_KEY` to your environment
3. Open Claude Code — `/guardrail` is available immediately

### Path B — I want the full demo app

Follow the complete setup below.

---

## Prerequisites

- **Node.js 18+** — `node --version`
- **pnpm** — `npm install -g pnpm`
- **Claude Code** — `npm install -g @anthropic-ai/claude-code`
- **Anthropic API key** — [console.anthropic.com](https://console.anthropic.com)
- **Claude Code v2.1.32+** — required for `/guardrail-debate` (Agent Teams)

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/Drewskee/claude-guardrails
cd claude-guardrails
pnpm install
```

### 2. Configure your API key

```bash
cp .env.example .env
```

Edit `.env`:

```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
```

`.env` is gitignored. Never remove it from `.gitignore`. See [API Key Security](#api-key-security) below.

### 3. Open with Claude Code

```bash
claude
```

`CLAUDE.md` is read automatically. All agents and commands are available immediately — no registration, no plugin install.

### 4. Start the dev server (demo app only)

```bash
pnpm dev
```

Open [http://localhost:3000/demos](http://localhost:3000/demos).

---

## Your first pipeline run

Score a prompt without generating any code:

```
/lint "Build a search input that filters members by name."
```

You will get a score (1-10) and a list of what is missing. If the score is below 7, the pipeline will tell you exactly what to add.

Run the full pipeline:

```
/guardrail "Build a search input that filters members by name."
```

This chains all four agents automatically. If the prompt scores below 7, the refiner rewrites it before generation starts.

---

## Pipeline overview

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

Full agent and command reference: [Pipeline Reference](./pipeline.md)

---

## API key security

Your `ANTHROPIC_API_KEY` goes in `.env`. That file is already gitignored (`*.env*` in `.gitignore`).

What **not** to do:
- Do not put your API key in `.claude/settings.json` — that file is committed
- Do not put your API key in `.claude/settings.local.json` unless that file is gitignored (it is not by default — add it)
- Do not hardcode the key anywhere in source files

For shared or enterprise environments:

```bash
# Add to .gitignore
echo ".claude/settings.local.json" >> .gitignore
```

Use `.claude/settings.local.json` for personal Claude Code overrides (model preference, allowed commands, MCP toggles) that should not be shared with the team.

For CI/CD, inject `ANTHROPIC_API_KEY` as a repository secret — never in committed config files.

Agent Teams deep dive including key management for teams: [Agent Teams Guide](./agent-teams.md)

---

## Team adoption

The agents and commands live in `.claude/` and are committed to git. Every developer on your team gets the same quality gates automatically when they open Claude Code in this repo.

**What to commit:**
- `.claude/agents/` — shared quality gates
- `.claude/commands/` — shared commands
- `.claude/settings.json` — shared model config and env flags (no secrets)
- `ai/prompts/` — treat prompts as source code; review prompt diffs in PRs
- `CLAUDE.md` and `AGENTS.md` — agent instruction files

**What not to commit:**
- `.env` — already gitignored
- `.claude/settings.local.json` — add to `.gitignore`; use for personal overrides only

**Enforcing the pipeline for your team:**

Add to `CLAUDE.md`:

```markdown
## Rules
1. Never generate code from a raw prompt. Run /lint first.
2. Never ship code without a test suite. /guardrail runs the test-generator automatically.
3. Run /guardrail-debate on any code touching auth, payments, or data.
```

Because `CLAUDE.md` is committed, these rules are in effect for every developer the moment they open Claude Code.

---

## Folder structure

```
claude-guardrails/
│
│  CORE PIPELINE — copy this into any project
│
├── CLAUDE.md                          ← Agent instructions (edit for your project)
├── AGENTS.md                          ← Tool-agnostic rules (read by Cursor, Codex, etc.)
├── .claude/
│   ├── settings.json                  ← Shared model config (commit this)
│   ├── agents/
│   │   ├── prompt-linter.md           ← Stage 1: quality gate
│   │   ├── prompt-refiner.md          ← Stage 2: constraint injection
│   │   ├── code-generator.md          ← Stage 3: production code
│   │   └── test-generator.md          ← Stage 4: test suite
│   └── commands/
│       ├── guardrail.md               ← Full pipeline (/guardrail)
│       ├── guardrail-debate.md        ← Adversarial review (/guardrail-debate)
│       ├── lint.md                    ← Score only (/lint)
│       └── refine.md                  ← Score + rewrite (/refine)
├── ai/
│   ├── prompts/                       ← Version-controlled prompts
│   └── reviews/                       ← Pipeline audit trail
│
│  DEMO APP — for live presentations only
│
├── .claude/
│   ├── commands/
│   │   ├── scaffold.md                ← DEMO: generate naive component
│   │   ├── place.md                   ← DEMO: save optimized component
│   │   └── reset.md                   ← DEMO: restore placeholders
│   └── mcp/
│       └── demo-scaffolder/           ← DEMO: MCP server for scaffolding
├── app/
│   ├── components/naive/              ← DEMO: AI-generated (no guardrails)
│   ├── components/optimized/          ← DEMO: pipeline output
│   ├── demos/                         ← DEMO: side-by-side comparison pages
│   └── data/                          ← DEMO: static fixtures
└── docs/
    ├── DEMO_RUNBOOK.md                ← DEMO: live presentation guide
    └── presentation.md                ← DEMO: slide deck notes
```

---

## Next steps

- [Pipeline Reference](./pipeline.md) — every agent, command, and MCP tool explained
- [Agent Teams Guide](./agent-teams.md) — run adversarial reviews with `/guardrail-debate`
- [Demo Scaffolder MCP](./mcp-demo-scaffolder.md) — how the demo app's scaffolding works
