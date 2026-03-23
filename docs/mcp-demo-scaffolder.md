# MCP: demo-scaffolder

The `demo-scaffolder` MCP generates intentionally naive (unoptimized) components from a realistic
prompt, then scaffolds the side-by-side comparison page so the guardrail pipeline output has
somewhere to land the moment it finishes.

---

## Why This Exists

The pipeline agents (prompt-linter, prompt-refiner, code-generator, test-generator) are kept
pure — they know nothing about the demo structure. The MCP handles all the scaffolding so the
agents stay focused on code quality, not file routing.

---

## Tool: `generate_naive`

**Input:** The original unoptimized prompt, exactly as you would type it.

**What it does:**
1. Detects the component type from keywords in the prompt (`table` → DataTable, `search` → SearchInput)
2. Writes the naive component to `app/components/naive/{Name}Naive.tsx`
3. Creates an optimized placeholder at `app/components/optimized/{Name}Optimized.tsx` (if one doesn't exist)
4. Scaffolds the side-by-side comparison page at `app/demos/{route}/page.tsx`
5. Returns the exact `/guardrail` command to run next

---

## Demo Flow

```
1.  generate_naive "Build a data table for members data."
    → writes DataTableNaive.tsx
    → scaffolds app/demos/data-table/page.tsx

2.  /guardrail "Build a data table that displays Georgia congressional members..."
    → pipeline runs all 4 stages
    → saves DataTableOptimized.tsx

3.  Browser → http://localhost:3000/demos/data-table
    → naive (red header) and optimized (green header) render side by side
```

---

## Naming Convention

| Prompt keywords | Component name | Naive file | Optimized file | Route |
|-----------------|----------------|------------|----------------|-------|
| `table`, `grid`, `data table` | `DataTable` | `DataTableNaive.tsx` | `DataTableOptimized.tsx` | `/demos/data-table` |
| `search`, `filter`, `input` | `SearchInput` | `SearchInputNaive.tsx` | `SearchInputOptimized.tsx` | `/demos/search-input` |

The naive component embeds the original prompt as a comment at the top — so the audience can
see exactly what was typed.

---

## Adding a New Demo Type

Edit `.claude/mcp/demo-scaffolder/index.ts` and add a new entry to `detectComponent()`:

```typescript
if (/\bform\b|\bcheckout\b/.test(lower)) {
  return {
    componentName: 'CheckoutForm',
    routeName: 'checkout-form',
    naiveTemplate: CHECKOUT_FORM_NAIVE,
    guardrailPrompt: 'Build a checkout form with ...',
  }
}
```

Then add the corresponding naive template string above `detectComponent`.

---

## Registration

Registered in `.claude/settings.json`:

```json
{
  "mcpServers": {
    "demo-scaffolder": {
      "command": "pnpm",
      "args": ["exec", "tsx", ".claude/mcp/demo-scaffolder/index.ts"]
    }
  }
}
```

Claude Code starts the server automatically when you open the project.

---

## Dependencies

- `@modelcontextprotocol/sdk` — MCP server runtime
- `tsx` — runs the TypeScript server without a compile step
- `zod` — input validation (bundled with the MCP SDK)