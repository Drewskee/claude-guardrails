# /refine

Score a prompt and return a production-ready version.
Two stages, no code generated.

## Usage

```
/refine "your prompt here"
```

Example:
```
/refine "Build a search input for members data. please use theme colors."
```

## What Happens

1. `prompt-linter` audits your prompt and returns a score
2. `prompt-refiner` rewrites it with all constraints enforced
3. You get the score, the issues, and the refined prompt — ready to copy into `/guardrail`

The gate never generates code. Use `/guardrail` when you're ready to run the full pipeline.

## The Prompt to Use in Claude Code

Paste this exactly, swapping in your prompt:

---

Run two agents in sequence on this prompt: "[YOUR PROMPT HERE]"

Step 1: Use the prompt-linter agent to audit it. Display the full Prompt Audit Report exactly as returned.

Step 2: Always run the prompt-refiner agent regardless of the score — pass it the original prompt and the linter's full issue list. Display the refined prompt in a clearly labelled code block titled "Your refined prompt — ready for /guardrail".

After both steps, print this exact line (replacing the refined prompt inline):

  /guardrail "[REFINED PROMPT — first sentence only, escaped for a single line]"

Label it: "Copy this to run the full pipeline."

STOP. Do not invoke any other agent. Do not generate code.

---

## Demo Flow

```
/reset

/scaffold "Build a search input for members data."
→ naive component appears at /demos/search-input

/refine "Build a search input for members data. please use theme colors."
→ LIVE: score 2/10, 4 issues flagged
→ LIVE: refined prompt appears — audience sees exactly what changed

/guardrail "[refined prompt]"
→ pipeline runs stages 3 and 4 (code + tests)

/place "SearchInput"
→ optimized slot fills in
```

## Why This Exists

`/lint` — score only, no changes. Use when iterating on your own wording.
`/refine` — score + rewrite. Use when you want the pipeline to fix it for you.
`/guardrail` — full pipeline. Use when you have a prompt you're happy with.