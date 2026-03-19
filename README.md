# Trust But Verify — Guardrails for AI-Assisted Code

> Companion code for the BrowserStack Meetup Atlanta talk by Drew Stephenson

AI increases speed. Guardrails preserve safety.

This repo gives you a complete Claude Code sub-agent pipeline that automatically lints, refines, generates, and tests AI-assisted code — so vague prompts never make it to production.

---

## What's Inside

```
trust-but-verify/
├── CLAUDE.md                        ← Orchestration rules Claude reads automatically
├── .claude/
│   ├── agents/
│   │   ├── prompt-linter.md         ← Stage 1: Audits your prompt, scores it 1-10
│   │   ├── prompt-refiner.md        ← Stage 2: Rewrites weak prompts into specs
│   │   ├── code-generator.md        ← Stage 3: Generates code with assumption blocks
│   │   └── test-generator.md        ← Stage 4: Writes tests targeting every assumption
│   └── commands/
│       ├── guardrail.md             ← Runs all 4 stages with one command
│       └── guardrail-debate.md      ← Bonus: Agent Teams adversarial review
└── ai/
    └── prompts/
        └── example-rate-limiter.md  ← Example of a versioned, refined prompt
```

---

## Prerequisites

**1. Install Claude Code**

```bash
npm install -g @anthropic-ai/claude-code
```

Claude Code requires Node.js 18 or higher. Check yours:

```bash
node --version
```

**2. Authenticate**

```bash
claude
```

Follow the login prompt. You'll need an Anthropic account.

**3. (Optional) Enable Agent Teams for the bonus demo**

Agent Teams is an experimental feature requiring Claude Code v2.1.32 or later.

Check your version:
```bash
claude --version
```

Enable the feature:
```bash
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
```

Or add it to your project settings in `.claude/settings.json`:
```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

---

## Quickstart

**1. Clone the repo**

```bash
git clone https://github.com/YOUR_USERNAME/trust-but-verify.git
cd trust-but-verify
```

**2. Open Claude Code in the project folder**

```bash
claude
```

Claude will automatically read CLAUDE.md and load all the agents.

**3. Run the full pipeline with one command**

```
/guardrail "Write a rate limiter."
```

Watch the pipeline run all 4 stages automatically.

**4. (Optional) Run the adversarial Agent Teams debate**

```
/guardrail-debate src/rate-limiter.ts
```

---

## The Pipeline Explained

```
Your Prompt
     ↓
prompt-linter      Scores it 1-10. Flags every missing constraint.
     ↓             Blocks generation if score is below 7.
prompt-refiner     Rewrites it with constraints, anti-patterns blocked,
     ↓             and assumption documentation required.
code-generator     Produces code with a full assumption + limitation block
     ↓             so QA knows exactly what to test.
test-generator     Writes tests that target every declared assumption.
                   Surfaces edge cases the code does not handle.
```

---

## Why This Matters

Vague prompts produce fragile code. The code often looks correct, passes happy-path tests, and fails under real-world constraints.

This pipeline treats prompts as specifications and agents as quality gates. Every assumption gets documented. Every assumption gets tested.

That is Trust But Verify in practice.

---

## Talk Slides

The full Gamma presentation from the BrowserStack Meetup is available here:
[Link coming soon]

---

## Questions

Reach out on LinkedIn: [Your LinkedIn URL]

*Presented at BrowserStack Meetup Atlanta — March 19, 2025*
