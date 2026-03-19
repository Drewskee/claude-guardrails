# /scaffold

Generate a naive component and scaffold the side-by-side demo comparison page.
Always run this BEFORE /guardrail so the demo page is ready when the pipeline finishes.

## Usage

```
/scaffold "your prompt here"
```

Example:
```
/scaffold "Build a data table for members data."
```

## What Happens

When you run this command, Claude will:

1. Call the `generate_naive` MCP tool with the exact prompt you provided
2. Confirm the files that were created
3. Give you the exact `/guardrail` prompt to run next

## What Gets Created

```
app/components/naive/{ComponentName}Naive.tsx      ← intentionally unoptimized
app/components/optimized/{ComponentName}Optimized.tsx  ← placeholder slot
app/demos/{route}/page.tsx                         ← side-by-side comparison page
```

The demo page imports both components immediately. Before you run `/guardrail`,
the right panel shows a placeholder. After you run `/place`, it shows the real thing.

## The Prompt to Use in Claude Code

Paste this exactly, swapping in your prompt:

---

Call the `generate_naive` MCP tool with this prompt: "[YOUR PROMPT HERE]"

After the tool completes, display:
1. The list of files created
2. The URL to navigate to: http://localhost:3000/demos/[route]
3. The exact /guardrail command to run next to generate the optimized version

---

## Full Demo Sequence

```
/scaffold "Build a data table for members data."
→ navigate to /demos/data-table  ← audience sees naive component immediately

/guardrail "[prompt output from scaffold]"
→ pipeline runs all 4 stages, code appears in conversation

/place "DataTable"
→ optimized slot fills in, page hot-reloads live
```
