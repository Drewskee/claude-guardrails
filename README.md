# Trust But Verify — Guardrails for AI-Assisted Code

> Companion code for the BrowserStack Meetup Atlanta talk by Drew Stephenson

AI increases speed. Guardrails preserve safety.

This repo is a Next.js app combined with a Claude Code sub-agent pipeline that automatically lints, refines, generates, and tests AI-assisted code — so vague prompts never make it to production.

---

## What's Inside

```
claude-guardrails/
├── CLAUDE.md                        ← Orchestration rules Claude reads automatically
├── AGENTS.md                        ← Tool-agnostic agent instructions (read by Claude, Cursor, Codex, etc.)
├── .claude/
│   ├── settings.json                ← Claude Code project configuration
│   ├── agents/
│   │   ├── prompt-linter.md         ← Stage 1: Audits your prompt, scores it 1-10
│   │   ├── prompt-refiner.md        ← Stage 2: Rewrites weak prompts into specs
│   │   ├── code-generator.md        ← Stage 3: Generates code with assumption blocks
│   │   └── test-generator.md        ← Stage 4: Writes tests targeting every assumption
│   └── commands/
│       ├── guardrail.md             ← Runs all 4 stages with one command
│       └── guardrail-debate.md      ← Bonus: Agent Teams adversarial review
├── ai/
│   └── prompts/
│       └── example-rate-limiter.md  ← Example of a versioned, refined prompt
├── app/                             ← Next.js app directory (generated code lands here too)
├── public/                          ← Static assets
└── next.config.ts                   ← Next.js configuration
```

---

## Prerequisites

**1. Install Node.js 18 or higher**

Claude Code and Next.js both require Node 18+. Check yours:

```bash
node --version
```

**2. Install pnpm**

```bash
npm install -g pnpm
```

**3. Install Claude Code**

```bash
npm install -g @anthropic-ai/claude-code
```

**4. Authenticate**

```bash
claude
```

Follow the login prompt. You'll need an Anthropic account.

**5. Choose your model**

Claude Code uses the model set in `.claude/settings.json`. Pick the right tier for the job:

| Model | ID | Best for |
|-------|----|----------|
| Opus | `claude-opus-4-6` | Most intelligent — complex reasoning, ambiguous prompts, critical code paths |
| Sonnet | `claude-sonnet-4-6` | Balanced — everyday development, the pipeline default |
| Haiku | `claude-haiku-4-5-20251001` | Fastest — high-volume tasks, tight latency budgets |

Set your model in `.claude/settings.json`:

```json
{
  "model": "claude-sonnet-4-6"
}
```

Or override for a single session:

```bash
claude --model claude-opus-4-6
```

**6. (Optional) Enable Agent Teams for the bonus demo**

Agent Teams is an experimental feature requiring Claude Code v2.1.32 or later.

Check your version:
```bash
claude --version
```

Enable the feature:
```bash
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
```

Or set it permanently in `.claude/settings.json`:
```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

---

## Settings File Reference

`.claude/settings.json` controls Claude Code's behavior for everyone who opens this project. Commit it so the whole team runs the same configuration.

```json
{
  "model": "claude-sonnet-4-6",
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "permissions": {
    "allow": [],
    "deny": []
  }
}
```

| Key | Description |
|-----|-------------|
| `model` | Which Claude model to use. See the model table above. |
| `env` | Environment variables injected into every Claude Code session for this project. |
| `permissions.allow` | Shell commands Claude can run without asking for confirmation. |
| `permissions.deny` | Shell commands Claude is never allowed to run. |

**Scope:** `.claude/settings.json` applies to this project only. `~/.claude/settings.json` applies globally across your machine. Project settings take precedence over global ones.

---

## Running the App

```bash
pnpm install && pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Running the Guardrails Pipeline

**1. Clone the repo and open Claude Code**

```bash
git clone https://github.com/Drewskee/claude-guardrails.git
cd claude-guardrails
claude
```

Claude reads `CLAUDE.md` automatically and loads all agents. No extra setup needed.

**2. Run the full pipeline with one command**

```
/guardrail "Write a rate limiter."
```

This chains all 4 stages automatically. The pipeline stops at Stage 1 if your prompt scores below 7.

**3. (Optional) Run the adversarial Agent Teams debate**

Use this on any code touching auth, payments, or data:

```
/guardrail-debate app/rate-limiter.ts
```

Three specialists — security, performance, and correctness — challenge each other's findings in real time. The finding that survives the debate is the one worth fixing.

---

## The Pipeline Explained

```
Your Prompt
     ↓
prompt-linter      Scores it 1-10. Flags every missing constraint.
     ↓             Blocks generation if score is below 7.
prompt-refiner     Rewrites it with constraints enforced,
     ↓             anti-patterns blocked, assumption docs required.
code-generator     Produces code with a full assumption + limitation block
     ↓             so QA knows exactly what to test.
test-generator     Writes tests that target every declared assumption.
                   Surfaces edge cases the code does not handle.
```

---

## AI Agent Instruction Files

This project includes two files that tell AI coding tools how to behave. They were added manually — Next.js does not generate them.

| File | Who reads it | Purpose |
|------|-------------|---------|
| `CLAUDE.md` | Claude Code | Loaded automatically every time you open this project in Claude Code. Contains standing instructions for the agent. |
| `AGENTS.md` | Claude Code, Cursor, OpenAI Codex, and others | Tool-agnostic instruction file. Any AI assistant that supports `AGENTS.md` will pick this up. |

### How they connect

`CLAUDE.md` contains a single line:

```
@AGENTS.md
```

The `@filename` syntax is Claude Code's include directive. It imports the contents of `AGENTS.md` as if they were written directly inside `CLAUDE.md`. This keeps instructions in one place while staying compatible with tools that only look for `AGENTS.md`.

### What `AGENTS.md` does in this project

It warns agents that this version of Next.js may have breaking changes relative to their training data, and instructs them to read `node_modules/next/dist/docs/` before writing any code. This prevents a common class of AI-generated bugs where the model uses outdated APIs or file conventions.

### How to customize them

Edit `AGENTS.md` to enforce your own project rules. Changes take effect immediately — no restart needed. Examples:

```markdown
# Project conventions
- All components live in `app/components/`, never inline in a page file.
- Use server components by default. Only add "use client" when the feature requires it.
- Do not install new packages without asking first.
```

Commit both files so the whole team gets consistent agent behavior.

---

## Why This Matters

Vague prompts produce fragile code. It often looks correct, passes happy-path tests, and fails under real-world constraints.

This pipeline treats prompts as specifications and agents as quality gates. Every assumption gets documented. Every assumption gets tested.

That is Trust But Verify in practice.

---

## Demo Scaffolder MCP

The `demo-scaffolder` MCP generates naive components and scaffolds side-by-side comparison pages so the pipeline output has somewhere to land.

See [docs/mcp-demo-scaffolder.md](docs/mcp-demo-scaffolder.md) for full details.

**Quick usage:**

```
generate_naive "Build a data table for members data."
```

Then run the pipeline:

```
/guardrail "Build a data table that displays Georgia congressional members..."
```

Navigate to `/demos/data-table` to see both components side by side.

---

## Deploy on Vercel

The fastest way to ship the Next.js app is [Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme). Connect your repo, and Vercel handles the rest.

See the [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying) for other hosting options.

---

## Talk Slides

The full Gamma presentation from the BrowserStack Meetup is available here:
[Link coming soon]

---

## Questions

Reach out on LinkedIn: [Your LinkedIn URL]

*Presented at BrowserStack Meetup Atlanta — March 19, 2025*
