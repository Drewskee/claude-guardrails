# Trust But Verify — Guardrail Pipeline

> AI increases speed. Guardrails preserve safety.

This project demonstrates production-grade AI-assisted development using
Claude Code sub-agents and agent teams as quality gates.

---

## The Pipeline

Every piece of AI-generated code in this project must pass through
the following stages **in order**:

```
Raw Prompt
    │
    ▼
[1] prompt-linter      → Score the prompt. Block if score < 7.
    │
    ▼
[2] prompt-refiner     → Rewrite with constraints, anti-patterns blocked,
    │                    assumption docs required.
    ▼
[3] code-generator     → Generate code WITH assumption + limitation docblock.
    │
    ▼
[4] test-generator     → Write tests that target every declared assumption.
    │
    ▼  (optional but recommended for complex or security-sensitive code)
[5] /guardrail-debate  → Agent team cross-examination. Three specialists
                         debate and challenge each other's findings.
```

---

## Agents Available

| Agent              | Trigger when...                                        |
|--------------------|--------------------------------------------------------|
| `prompt-linter`    | You have a raw prompt and need it audited              |
| `prompt-refiner`   | The linter returned score < 7 or found issues          |
| `code-generator`   | You have a refined, audited prompt ready to implement  |
| `test-generator`   | Code has been generated and needs a test suite         |

Run `/guardrail-debate` for adversarial agent team review.

---

## Folder Structure

```
trust-but-verify/
├── CLAUDE.md                        ← You are here (orchestration rules)
├── .claude/
│   ├── agents/
│   │   ├── prompt-linter.md         ← Stage 1: Audit the prompt
│   │   ├── prompt-refiner.md        ← Stage 2: Rewrite the prompt
│   │   ├── code-generator.md        ← Stage 3: Generate code
│   │   └── test-generator.md        ← Stage 4: Generate tests
│   └── commands/
│       └── guardrail-debate.md      ← Bonus: Agent Teams debate
├── ai/
│   ├── prompts/                     ← Version-controlled prompts (Slide 6)
│   │   └── example-rate-limiter.md
│   └── reviews/                     ← Debate output lands here
└── src/                             ← Generated code lives here
```

---

## Rules (Enforced by CLAUDE.md)

1. **Never generate code from a raw prompt.** Always run `prompt-linter` first.
2. **Never ship code without a test suite.** `test-generator` is mandatory.
3. **All prompts live in `ai/prompts/`.** Treat them as source code.
4. **All code must include an assumption + limitation docblock.**
   QA uses this block to write targeted tests.
5. **Run `/guardrail-debate` for any code touching auth, payments, or data.**

---

## Quick Start (Demo Workflow)

```
You: "I need a rate limiter. Use the prompt-linter agent on this prompt:
     'Write a rate limiter.'"

→ prompt-linter flags: no runtime, no storage strategy, no concurrency plan
→ prompt-refiner rewrites with all constraints
→ code-generator produces code with assumption block
→ test-generator writes tests targeting every assumption
→ /guardrail-debate runs 3-agent debate on the output
```

---

*This project is the live demo companion for the
"Trust But Verify: Guardrails for AI-Assisted Code" talk.*
