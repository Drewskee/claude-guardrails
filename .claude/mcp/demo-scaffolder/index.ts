/**
 * demo-scaffolder MCP server
 *
 * Tools:
 *
 *   generate_naive
 *     Calls claude-haiku-4-5 with the user's raw, unrefined prompt.
 *     No constraints, no spec, no planted comments. Flaws emerge naturally.
 *     Writes the component to app/components/naive/ and scaffolds the
 *     side-by-side comparison page at app/demos/{route}/page.tsx.
 *     The guardrail prompt returned is built dynamically: raw prompt +
 *     component-type constraints (debounce, ARIA, pagination, etc.).
 *
 *   reset_demo
 *     Restores optimized and naive placeholders (keeps imports valid so pages
 *     don't break), clears ai/reviews and app/__tests__.
 *     /scaffold then overwrites the naive placeholder with the real component.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { writeFileSync, mkdirSync, existsSync, readdirSync, rmSync, readFileSync } from 'fs'
import { join } from 'path'
import Anthropic from '@anthropic-ai/sdk'

const ROOT = process.cwd()

// Load .env from project root — API key lives there, not in .mcp.json
;(function loadDotEnv() {
  try {
    const envPath = join(ROOT, '.env')
    if (!existsSync(envPath)) return
    for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx === -1) continue
      const key = trimmed.slice(0, eqIdx).trim()
      const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
      if (key && !(key in process.env)) process.env[key] = value
    }
  } catch { /* rely on shell env if .env is missing */ }
})()

const anthropic = new Anthropic() // reads ANTHROPIC_API_KEY from .env or shell

function getConfiguredModel(): string {
  try {
    const settings = JSON.parse(readFileSync(join(ROOT, '.claude/settings.json'), 'utf-8'))
    return settings.naiveModel ?? 'claude-haiku-4-5-20251001'
  } catch {
    return 'claude-haiku-4-5-20251001'
  }
}

// ---------------------------------------------------------------------------
// Component registry
// ---------------------------------------------------------------------------

interface ComponentConfig {
  componentName: string
  routeName: string
  dataFile: string
  dataSchema: string
}

function detectComponent(prompt: string): ComponentConfig | null {
  const lower = prompt.toLowerCase()

  if (/\btable\b|\bgrid\b|data\s*table/.test(lower)) {
    return {
      componentName: 'DataTable',
      routeName: 'data-table',
      dataFile: 'app/data/members-100.json',
      dataSchema: `{ data: Array<{
  bioguide_id: string
  full_name: string
  party: string
  district: number | null
  chamber: string
  profile_image_url: string
  ideology_label: string
  ideology_score: number
  total_votes: number
}> }`,
    }
  }

  if (/\bsearch\b|\bfilter\b|\binput\b/.test(lower)) {
    return {
      componentName: 'SearchInput',
      routeName: 'search-input',
      dataFile: 'app/data/members-10.json',
      dataSchema: `{ data: Array<{
  bioguide_id: string
  full_name: string
  party: string
  district: number | null
  chamber: string
}> }`,
    }
  }

  return null
}

// ---------------------------------------------------------------------------
// Claude-generated naive component
// ---------------------------------------------------------------------------

async function generateNaiveComponent(
  prompt: string,
  config: ComponentConfig
): Promise<string> {
  const response = await anthropic.messages.create({
    model: getConfiguredModel(),
    max_tokens: 4096,
    system: `You are a developer writing a quick React component for Next.js.
Output only the component code — no explanation, no markdown code fences, no commentary.
Add 'use client' at the top if the component uses hooks or browser APIs.
The component must be a default export named ${config.componentName}Naive.
Always output the complete file — never truncate or leave the component unfinished.`,
    messages: [
      {
        role: 'user',
        content: `${prompt}

Data is available at ../../data/${config.dataFile.split('/').pop()} as an import.
The data shape is: ${config.dataSchema}

Import path: import membersData from '../../data/${config.dataFile.split('/').pop()}'`,
      },
    ],
  })

  if (response.stop_reason === 'max_tokens') {
    throw new Error(
      'Claude hit the token limit and the component was truncated. ' +
        'The file was not written. Try a simpler prompt or reduce the scope of the component.'
    )
  }

  const block = response.content.find(b => b.type === 'text')
  if (!block || block.type !== 'text') throw new Error('No text in Claude response')

  // Strip markdown fences if Claude included them anyway
  return block.text
    .replace(/^```(?:tsx?|jsx?|typescript)?\n?/m, '')
    .replace(/\n?```$/m, '')
    .trim()
}

// ---------------------------------------------------------------------------
// Demo page template — shared by both component types
// ---------------------------------------------------------------------------

const DEMO_PAGE = (componentName: string, naivePrompt: string) => {
  const importBase = componentName
  return `import ${importBase}Naive from '../../components/naive/${importBase}Naive'
import ${importBase}Optimized from '../../components/optimized/${importBase}Optimized'

const NAIVE_PROMPT = '${naivePrompt}'
const REFINED_PROMPT = ''

export default function ${importBase}Demo() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[1600px] mx-auto">
        <a href="/demos" className="text-sm text-gray-400 hover:text-gray-600 mb-6 inline-block">
          ← All demos
        </a>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">${importBase.replace(/([A-Z])/g, ' $1').trim()}</h1>
        <p className="text-gray-500 mb-8">Same data. Same task. Different prompt quality.</p>

        <div className="grid grid-cols-2 gap-6">
          {/* Naive */}
          <div className="flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-red-100 bg-red-50">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800">Naive — No Guardrails</p>
                <p className="text-xs text-red-600 font-mono mt-0.5">&quot;{NAIVE_PROMPT}&quot;</p>
              </div>
            </div>
            <div className="p-5 grow overflow-auto">
              <${importBase}Naive />
            </div>
          </div>

          {/* Optimized */}
          <div className="flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-green-100 bg-green-50">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-green-800">Optimized — Pipeline Output</p>
                <p className="text-xs text-green-600 font-mono mt-0.5 line-clamp-2">{REFINED_PROMPT ? \`"\${REFINED_PROMPT}"\` : 'refined by prompt-linter → prompt-refiner → code-generator'}</p>
              </div>
            </div>
            <div className="p-5 grow overflow-auto">
              <${importBase}Optimized />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
`
}

// ---------------------------------------------------------------------------
// Placeholder templates (naive + optimized)
// ---------------------------------------------------------------------------

const NAIVE_PLACEHOLDER = (componentName: string) => `'use client'

export default function ${componentName}Naive() {
  return (
    <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
      <p className="text-sm font-mono text-gray-500">Run /scaffold to generate</p>
    </div>
  )
}
`

const OPTIMIZED_PLACEHOLDER = (componentName: string, guardrailPrompt: string) => `// Pipeline placeholder — run /guardrail to replace this with the optimized component.
//
// Suggested prompt:
//   /guardrail "${guardrailPrompt}"
//
// Output will be saved to: app/components/optimized/${componentName}Optimized.tsx

export default function ${componentName}Optimized() {
  return (
    <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
      <p className="text-sm font-mono text-gray-500">Pipeline output will appear here</p>
      <p className="text-xs font-mono text-gray-400 mt-2">Run /guardrail to generate</p>
    </div>
  )
}
`

// ---------------------------------------------------------------------------
// MCP server
// ---------------------------------------------------------------------------

const server = new McpServer({ name: 'demo-scaffolder', version: '1.0.0' })

server.tool(
  'generate_naive',
  'Generate a naive (unoptimized) component by calling Claude with the raw prompt — no constraints, no spec. ' +
    'Scaffolds the side-by-side demo comparison page. Use this before running /guardrail.',
  { prompt: z.string().describe('The original unoptimized prompt exactly as the user typed it') },
  async ({ prompt }) => {
    const config = detectComponent(prompt)

    if (!config) {
      return {
        content: [
          {
            type: 'text' as const,
            text: 'Could not detect component type. Include keywords like "table", "data table", "search", or "input" in your prompt.',
          },
        ],
      }
    }

    const { componentName, routeName } = config

    // Generate naive component via Claude (raw prompt, no constraints)
    const naiveCode = await generateNaiveComponent(prompt, config)

    // Write naive component
    const naiveDir = join(ROOT, 'app/components/naive')
    mkdirSync(naiveDir, { recursive: true })
    writeFileSync(join(naiveDir, `${componentName}Naive.tsx`), naiveCode + '\n')

    // Write optimized placeholder (only if one doesn't already exist)
    const optimizedDir = join(ROOT, 'app/components/optimized')
    mkdirSync(optimizedDir, { recursive: true })
    const optimizedPath = join(optimizedDir, `${componentName}Optimized.tsx`)
    if (!existsSync(optimizedPath)) {
      writeFileSync(optimizedPath, OPTIMIZED_PLACEHOLDER(componentName, prompt))
    }

    // Scaffold demo comparison page
    const demoDir = join(ROOT, `app/demos/${routeName}`)
    mkdirSync(demoDir, { recursive: true })
    writeFileSync(join(demoDir, 'page.tsx'), DEMO_PAGE(componentName, prompt))

    return {
      content: [
        {
          type: 'text' as const,
          text: [
            `✓ app/components/naive/${componentName}Naive.tsx  (generated by Claude from raw prompt)`,
            `✓ app/demos/${routeName}/page.tsx`,
            ``,
            `Now run the exact same prompt through the pipeline:`,
            ``,
            `  /guardrail "${prompt}"`,
            ``,
            `The pipeline will save to: app/components/optimized/${componentName}Optimized.tsx`,
            ``,
            `View comparison at: http://localhost:3000/demos/${routeName}`,
          ].join('\n'),
        },
      ],
    }
  }
)

// ---------------------------------------------------------------------------
// Tool: reset_demo
// ---------------------------------------------------------------------------

const KNOWN_COMPONENT_NAMES = ['SearchInput', 'DataTable']

function clearDir(dirPath: string) {
  if (!existsSync(dirPath)) return 0
  const files = readdirSync(dirPath).filter(f => f.endsWith('.tsx') || f.endsWith('.md') || f.endsWith('.ts'))
  files.forEach(f => rmSync(join(dirPath, f)))
  return files.length
}

server.tool(
  'reset_demo',
  'Reset the demo to its pre-run state: restore optimized placeholders, clear naive components, ai/reviews, and app/__tests__. Run this before a fresh demo.',
  { _noop: z.string().optional().describe('No input required') },
  async () => {
    const log: string[] = []

    // Restore optimized placeholders
    const optimizedDir = join(ROOT, 'app/components/optimized')
    mkdirSync(optimizedDir, { recursive: true })
    for (const componentName of KNOWN_COMPONENT_NAMES) {
      writeFileSync(
        join(optimizedDir, `${componentName}Optimized.tsx`),
        OPTIMIZED_PLACEHOLDER(componentName, 'Run /scaffold first to get the suggested /guardrail prompt.')
      )
      log.push(`✓ app/components/optimized/${componentName}Optimized.tsx → placeholder restored`)
    }

    // Restore naive placeholders (keeps imports valid; /scaffold overwrites with real component)
    const naiveDir = join(ROOT, 'app/components/naive')
    mkdirSync(naiveDir, { recursive: true })
    for (const componentName of KNOWN_COMPONENT_NAMES) {
      writeFileSync(join(naiveDir, `${componentName}Naive.tsx`), NAIVE_PLACEHOLDER(componentName))
      log.push(`✓ app/components/naive/${componentName}Naive.tsx → placeholder restored`)
    }

    // Reset REFINED_PROMPT in demo pages back to empty string
    const demoRoutes: Record<string, string> = {
      SearchInput: 'search-input',
      DataTable: 'data-table',
    }
    for (const [, route] of Object.entries(demoRoutes)) {
      const pagePath = join(ROOT, `app/demos/${route}/page.tsx`)
      if (existsSync(pagePath)) {
        const updated = readFileSync(pagePath, 'utf-8').replace(
          /const REFINED_PROMPT = '.*'/,
          "const REFINED_PROMPT = ''"
        )
        writeFileSync(pagePath, updated)
        log.push(`✓ app/demos/${route}/page.tsx → REFINED_PROMPT cleared`)
      }
    }

    // Clear ai/reviews pipeline summaries
    const reviewsCleared = clearDir(join(ROOT, 'ai/reviews'))
    log.push(`✓ ai/reviews/ — ${reviewsCleared} file(s) removed`)

    // Clear generated tests
    const testsCleared = clearDir(join(ROOT, 'app/__tests__'))
    log.push(`✓ app/__tests__/ — ${testsCleared} file(s) removed`)

    return {
      content: [
        {
          type: 'text' as const,
          text: ['Demo reset complete.', '', ...log, '', 'Ready to run /scaffold again.'].join('\n'),
        },
      ],
    }
  }
)

const transport = new StdioServerTransport()
void (async () => {
  await server.connect(transport)
})()
