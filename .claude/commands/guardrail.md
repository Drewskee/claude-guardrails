# /guardrail

Run the full Trust But Verify pipeline on any prompt.
One command. All 4 stages. Automatic.

## Usage

```
/guardrail "your prompt here"
```

Example:
```
/guardrail "Write a rate limiter."
```

## What Happens

When you run this command, Claude will automatically chain all 4 sub-agents in order:

```
Your Prompt
     ↓
[1] prompt-linter      Scores it. If score is below 7, pipeline pauses here
     ↓                 and tells you what's missing before going further.
[2] prompt-refiner     Rewrites it with constraints, anti-patterns blocked,
     ↓                 assumption docs required.
[3] code-generator     Produces code with a full assumption + limitation block.
     ↓
[4] test-generator     Writes tests that target every declared assumption.
     ↓
Done. Output saved to /ai/reviews/
```

If the linter scores the prompt 7 or above, it skips the refiner and goes
straight to generation. You'll be told either way.

## The Prompt to Use in Claude Code

Paste this exactly, swapping in your prompt:

---

Run the full guardrail pipeline on this prompt: "[YOUR PROMPT HERE]"

Step 1: Use the prompt-linter agent to audit it and return a score.

Read the "Safe to generate:" field from the linter's report:
  IF "Safe to generate: NO":
    Display the full audit report.
    Print: "Pipeline halted — score X/10 is below the 7/10 threshold."
    Print: "Add the flagged constraints and re-run /guardrail."
    STOP. Do not invoke any other agent. Do not proceed to step 2.

  IF "Safe to generate: YES":
    Continue to step 2.

Step 2: Use the prompt-refiner agent to rewrite the prompt using the linter's issues.
Step 3: Use the code-generator agent to produce code from the refined prompt.
Step 4: Use the test-generator agent to write a test suite targeting every assumption in the generated code.

After step 3, detect the component type from the original prompt and save automatically:
- "search" or "input" in prompt → componentName=SearchInput, route=search-input
- "table" or "data table" in prompt → componentName=DataTable, route=data-table

Then do both of the following:
1. Save the generated code to: app/components/optimized/{ComponentName}Optimized.tsx
   (overwrite the existing placeholder — do not skip this step)
2. In app/demos/{route}/page.tsx, update the REFINED_PROMPT constant:
   Find the line:  const REFINED_PROMPT = ''
   Replace with:   const REFINED_PROMPT = '{first sentence of the [Task] section from the refined prompt, escaped for a JS string — no line breaks}'

Save a pipeline summary to ai/reviews/[descriptive-name]-pipeline.md

---

## Optional: Add the Debate Round

After the pipeline completes, run:

```
/guardrail-debate src/[your-generated-file]
```

This spins up the Agent Teams adversarial review on top of whatever
the pipeline produced.

## Why This Is Better Than Running Agents Manually

Without this command you have to remember the order, pass context between
steps yourself, and decide when to skip the refiner. This command handles
all of that. One line in, full pipeline out.
