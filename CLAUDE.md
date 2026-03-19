# claude-guardrails

> AI increases speed. Guardrails preserve safety.

This is a Claude Code sub-agent pipeline that automatically lints, refines,
generates, and tests AI-assisted code. Every prompt goes through a quality
gate before a single line of code is written.

---

## How This Works

When you open Claude Code in this project, this file is read automatically.
The agents and commands below are available immediately. You do not need to
configure anything.

---

## The Pipeline

Every piece of AI-generated code in this project must pass through these
stages in order. Never skip a stage.

```
Your Prompt
     ↓
[1] prompt-linter      Scores the prompt 1-10. Flags every missing constraint.
     ↓                 Pipeline stops here if score is below 7.
[2] prompt-refiner     Rewrites the prompt with constraints enforced,
     ↓                 anti-patterns blocked, assumption docs required.
[3] code-generator     Produces code with a full assumption and limitation
     ↓                 block so QA knows exactly what to test.
[4] test-generator     Writes tests targeting every declared assumption.
     ↓                 Surfaces edge cases the code does not handle.
[5] /guardrail-debate  Optional. Spawns an Agent Team of three specialists
                       who challenge each other's findings in real time.
                       Run this on any code touching auth, payments, or data.
```

---

## Kick Off the Full Pipeline

Run everything with one command:

```
/guardrail "your prompt here"
```

Example:

```
/guardrail "Write a rate limiter."
```

The command chains all four agents automatically and saves output to the
correct folders. If the linter scores the prompt 7 or above, the refiner
is skipped and generation starts immediately. You will be told either way.

---

## Run the Adversarial Debate

```
/guardrail-debate src/your-file.ts
```

Spawns three Agent Team specialists in parallel — security, performance,
and correctness — who share findings and actively try to disprove each other.
The finding that survives the debate is the one worth fixing.

Requires Claude Code v2.1.32 or later with Agent Teams enabled:

```bash
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
```

---

## Agents

| Agent | What it does |
|-------|-------------|
| `prompt-linter` | Audits a raw prompt and scores it 1-10 |
| `prompt-refiner` | Rewrites a weak prompt into a production-grade spec |
| `code-generator` | Generates code with assumption and limitation blocks |
| `test-generator` | Writes tests that target every declared assumption |

---

## Commands

| Command | What it does |
|---------|-------------|
| `/guardrail` | Runs all 4 stages from one prompt |
| `/guardrail-debate` | Adversarial Agent Teams review on generated code |

---

## Folder Structure

```
claude-guardrails/
├── CLAUDE.md                     ← You are here
├── README.md                     ← Public-facing setup guide
├── .claude/
│   ├── agents/
│   │   ├── prompt-linter.md      ← Stage 1
│   │   ├── prompt-refiner.md     ← Stage 2
│   │   ├── code-generator.md     ← Stage 3
│   │   └── test-generator.md     ← Stage 4
│   └── commands/
│       ├── guardrail.md          ← Full pipeline command
│       └── guardrail-debate.md   ← Agent Teams debate command
├── ai/
│   ├── prompts/                  ← Version-controlled prompts live here
│   └── reviews/                  ← Debate output is saved here
└── app/                          ← Generated code lands here
```

---

## Rules

1. Never generate code from a raw prompt. Always run the linter first.
2. Never ship code without a test suite. The test-generator is not optional.
3. All prompts live in `ai/prompts/`. Treat them as source code.
4. All generated code must include an assumption and limitation docblock.
5. Run `/guardrail-debate` on any code touching auth, payments, or data.

---

## Why Prompts Live in Version Control

A prompt is a specification. If it changes, the output changes. Storing
prompts in `ai/prompts/` and committing them with Git means you can review
prompt diffs in PRs, roll back a bad prompt, and see exactly what instruction
produced what code.

This is Slide 6 of the Trust But Verify talk made real.

---

@AGENTS.md

*github.com/Drewskee/claude-guardrails*