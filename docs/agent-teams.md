# Agent Teams Guide

> Run three specialist agents in parallel who challenge each other's findings — so the bug that survives the debate is the one worth fixing.

---

## What are Agent Teams?

Agent Teams is an experimental Claude Code feature that lets you spawn multiple specialized sub-agents that run concurrently, share findings, and actively try to disprove each other. Unlike a single reviewer, they cannot reinforce each other's blind spots — each specialist is seeded with a different lens.

In this pipeline, `/guardrail-debate` uses Agent Teams to run a three-way adversarial review:

| Specialist | Mandate |
|------------|---------|
| **Security** | Injection, auth bypass, unvalidated input, data exposure, SSRF, insecure defaults |
| **Performance** | N+1 queries, unbounded loops, missing memoization, re-render storms, memory leaks |
| **Correctness** | Logic errors, race conditions, off-by-one, broken assumptions, unhandled edge cases |

Each specialist works independently first. Then each reads the other two specialists' findings and tries to disprove them. A finding that all three agree on after debate is high-confidence. A finding that gets knocked down in debate was probably false alarm.

---

## Requirements

| Requirement | Check |
|-------------|-------|
| Claude Code v2.1.32 or later | `claude --version` |
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` env var set to `1` | See setup below |
| Anthropic API key | `echo $ANTHROPIC_API_KEY` |

---

## Local setup

### Step 1 — Set the environment variable

This repo's `settings.json` already includes the flag:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

If you are adopting the pipeline into your own repo, add this to your `.claude/settings.json`.

You can also set it for the current shell session:

```bash
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
claude
```

### Step 2 — Protect your API key

The `ANTHROPIC_API_KEY` is read from the environment. Claude Code picks it up automatically from your `.env` file or from the shell environment.

**What to do:**

```bash
# In this repo — .env is already gitignored
cp .env.example .env
# Edit .env and add your key
```

**What not to do:**

```bash
# NEVER put your key here — this file is committed to git
.claude/settings.json      # ❌

# NEVER hardcode it in source files
const client = new Anthropic({ apiKey: "sk-ant-..." })  # ❌
```

**For shared dev machines or CI:**

```bash
# Export in your shell profile (~/.zshrc or ~/.bashrc)
export ANTHROPIC_API_KEY=sk-ant-api03-your-key-here

# Or use a secrets manager and inject at runtime
# Never store keys in version control
```

### Step 3 — Add settings.local.json to .gitignore

`.claude/settings.local.json` is your personal Claude Code config (allowed commands, MCP toggles, model overrides). It is not gitignored by default in this repo. Add it:

```bash
echo ".claude/settings.local.json" >> .gitignore
git add .gitignore
git commit -m "gitignore settings.local.json"
```

This prevents personal overrides or accidentally-included credentials from being committed.

---

## Running a debate

Point `/guardrail-debate` at any file you want reviewed:

```
/guardrail-debate app/components/optimized/SearchInputOptimized.tsx
```

**When to use it:**

- Code touching authentication or authorization
- Code handling payments or financial data
- Code that reads, writes, or transforms user data
- Complex algorithms where you want an adversarial sanity check
- Any code where a subtle bug would be expensive

**What happens:**

1. Three agents are spawned in parallel — each reads the file independently
2. Each produces a findings report: vulnerability, severity, evidence, exploit scenario
3. Each agent is then shown the other two reports and asked to challenge them
4. Findings that survive cross-examination are flagged as high-confidence
5. The consensus report is saved to `ai/reviews/{filename}-debate.md`

---

## Reading the output

The debate output in `ai/reviews/` follows this structure:

```markdown
# Debate: {filename}

## Security Findings
### Finding: [title]
- Severity: Critical / High / Medium / Low
- Evidence: [exact code location]
- Exploit scenario: [how an attacker would use this]
- Challenged by Performance agent: [agree / disagree + reasoning]
- Challenged by Correctness agent: [agree / disagree + reasoning]
- Consensus: Confirmed / Disputed

## Performance Findings
...

## Correctness Findings
...

## Consensus: Items to fix
[Only findings that survived the debate]
```

Fix the items in **Consensus: Items to fix**. Treat disputed findings as informational — they may still be worth reviewing, but they did not hold up under scrutiny.

---

## Enterprise use: running debates at scale

For teams where multiple developers regularly produce AI-generated code, the debate step is most valuable on:

1. **Pull request review** — run `/guardrail-debate` on new AI-generated files before merging
2. **Auth/payment modules** — block merge if any Critical finding survives debate
3. **Shared library code** — high blast radius, worth the extra review cost

### Extending the specialists

The three default specialists (security, performance, correctness) are defined in `.claude/commands/guardrail-debate.md`. You can add or replace specialists for your domain:

```markdown
## Specialists

### Accessibility
Review {file} for WCAG 2.1 AA violations...

### Compliance
Review {file} for GDPR/CCPA data handling requirements...
```

Each specialist is just a prompt fragment. Edit the command file and commit it — the whole team gets the updated specialist on their next Claude Code session.

---

## Troubleshooting

**"Agent Teams is not enabled"**

Check the env var is set:

```bash
echo $CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS
# Should print: 1
```

If it is not set, Claude Code may have launched before the env was exported. Restart Claude Code after setting the variable, or verify it is in `settings.json`.

**"Version X does not support Agent Teams"**

Update Claude Code:

```bash
npm update -g @anthropic-ai/claude-code
claude --version
```

You need v2.1.32 or later.

**Debate produces conflicting findings that are hard to interpret**

The debate is adversarial by design. If specialists disagree without resolution, treat it as a signal that the code is ambiguous. That ambiguity is worth resolving in the code itself — clearer naming, explicit type constraints, or a comment explaining the intent.