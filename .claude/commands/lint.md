# /lint

Score a prompt before running the pipeline.
Use this to catch missing constraints early — before any code is written.

## Usage

```
/lint "your prompt here"
```

Example:
```
/lint "Build a search input for members data."
```

## What Happens

1. The `prompt-linter` agent audits your prompt against every quality category
2. A score from 1–10 is returned with every issue flagged
3. **Score < 7** → You get a numbered action list of exactly what to add. Pipeline stops here.
4. **Score ≥ 7** → Approved. The exact `/guardrail` command is printed, ready to copy.

The gate never auto-advances to code generation. That pause is intentional.

## The Prompt to Use in Claude Code

Paste this exactly, swapping in your prompt:

---

Use the prompt-linter agent to audit this prompt: "[YOUR PROMPT HERE]"

Display the full Prompt Audit Report exactly as the agent returns it.

Then read the "Safe to generate:" field from the report:

IF "Safe to generate: NO":
  - Extract every row from the Issues Found table
  - Print a numbered action list titled: "Add these constraints before running /guardrail:"
  - For each issue, write one sentence: what to add and why (use the Risk column as the reason)
  - End with this exact line: "Revise your prompt and run /lint again. When your score is 7 or above, run /guardrail."
  - STOP. Do not invoke any other agent.

IF "Safe to generate: YES":
  - Print: "Approved — score meets the 7/10 threshold."
  - Print the exact command the user should copy-paste:
      /guardrail "[THE EXACT PROMPT THAT WAS AUDITED]"
  - STOP. Do not run /guardrail automatically.

---

## Demo Flow

```
/reset

/scaffold "Build a search input for members data."
→ naive component appears at /demos/search-input

/lint "Build a search input for members data."
→ LIVE: score 3-4/10 — flags missing constraints
→ audience sees exactly what's wrong before code is written

[refine the prompt on stage, adding the flagged constraints]

/lint "Build a search input... [with constraints added]"
→ LIVE: score 8/10 — approved

/guardrail "[refined prompt]"
→ pipeline runs all 4 stages

/place "SearchInput"
→ optimized slot fills in, page hot-reloads
```

## Why This Exists

`/guardrail` runs the linter internally but moves on automatically.
`/lint` surfaces the gate as a standalone, interactive step — useful when
you want to iterate on a prompt before committing to the full pipeline,
or when you want to show an audience exactly what the linter catches
before a single line of code is written.