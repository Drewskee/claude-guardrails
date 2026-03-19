# /guardrail-debate

Spin up an Agent Team to pressure-test AI-generated code before it ships.

## When to Use This

Use `/guardrail-debate` when:
- The code-generator produced something you want stress-tested
- You want adversarial review, not just a checklist pass
- You need to find edge cases no single reviewer would catch

## What It Does

Spawns **3 specialist teammates** who actively try to disprove each other:

| Teammate        | Role                                                        |
|-----------------|-------------------------------------------------------------|
| **security**    | Looks for injection, auth bypass, data exposure, SSRF      |
| **performance** | Looks for N+1 queries, unbounded loops, memory leaks        |
| **correctness** | Looks for logic errors, race conditions, assumption breaks  |

Each teammate investigates independently, then they share findings and
**challenge each other's conclusions** — like a scientific debate.
The theory that survives the cross-examination is the one worth acting on.

## How to Run It

```
/guardrail-debate <path-to-generated-code>
```

Example:
```
/guardrail-debate app/rate-limiter.ts
```

## The Prompt to Use in Claude Code

Paste this into your Claude Code session after enabling Agent Teams:

---

You are the lead agent. Spawn 3 teammates to debate the quality of the code
in `[FILE PATH]`. Do NOT generate code — only analyse what exists.

**Teammate setup:**

- Teammate 1 (security): Find every security vulnerability. Be specific —
  name the attack vector and the exact line.

- Teammate 2 (performance): Find every performance problem. Include
  realistic traffic numbers that would trigger each issue.

- Teammate 3 (correctness): Find every logic error, race condition, or
  assumption violation. Reference the code's own assumption block.

**Debate instructions:**
Once each teammate has their initial findings, have them share with the
group and actively try to DISPROVE each other's claims. A finding only
survives if it withstands challenge.

Save the final consensus to `ai/reviews/[filename]-debate.md`.

---

## Why This Matters (The Talk Slide Connection)

This is Slide 5 — "Generate Tests First" — taken one level further.

Sequential review suffers from anchoring: the first reviewer's framing
biases everyone after them. Multiple independent investigators actively
trying to disprove each other surface the truth faster.

The finding that survives the debate is the one you must fix before shipping.

## Enabling Agent Teams

Agent Teams require Claude Code v2.1.32 or later. Check with:
```bash
claude --version
```

Enable the feature:
```bash
# Option 1: Shell environment
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1

# Option 2: In .claude/settings.json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```
