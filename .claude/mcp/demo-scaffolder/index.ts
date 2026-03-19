/**
 * demo-scaffolder MCP server
 *
 * Generates an intentionally naive (unoptimized) component from a realistic prompt,
 * then scaffolds the side-by-side demo comparison page.
 *
 * The naive component deliberately omits debounce, loading states, error handling,
 * accessibility, and mobile responsiveness — making the contrast with the pipeline
 * output immediately visible on screen.
 *
 * Tool: generate_naive
 *   Input:  prompt — the original, unoptimized prompt the user typed
 *   Output: writes to app/components/naive/ and app/demos/[route]/page.tsx
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { writeFileSync, mkdirSync, existsSync } from 'fs'
import { join } from 'path'

const ROOT = process.cwd()

// ---------------------------------------------------------------------------
// Naive component templates
// ---------------------------------------------------------------------------

const SEARCH_INPUT_NAIVE = (prompt: string) => `'use client'

// ⚠️  DEMO — Intentionally unoptimized.
// Original prompt: "${prompt}"
//
// Problems to spot:
//   - Filters on every keystroke — no debounce
//   - No loading state
//   - No empty state message
//   - No error handling
//   - No ARIA labels — screen readers cannot identify this input
//   - No keyboard navigation for results
//   - Not mobile responsive
//   - Uses \`any\` type throughout

import { useState } from 'react'
import membersData from '../../data/members-10.json'

export default function SearchInputNaive() {
  const [query, setQuery] = useState('')

  const results = (membersData.data as any[]).filter((m: any) =>
    m.full_name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search..."
        style={{ width: '100%', padding: '8px', fontSize: '14px' }}
      />
      <div>
        {results.map((m: any) => (
          <div
            key={m.bioguide_id}
            style={{ padding: '8px', borderBottom: '1px solid #eee' }}
          >
            {m.full_name} — {m.party} — District {m.district ?? 'Senate'}
          </div>
        ))}
      </div>
    </div>
  )
}
`

const DATA_TABLE_NAIVE = (prompt: string) => `// ⚠️  DEMO — Intentionally unoptimized.
// Original prompt: "${prompt}"
//
// Problems to spot:
//   - Dumps all records at once — no pagination
//   - No column sorting
//   - No loading skeleton — page jumps when data loads
//   - No profile images — ignores profile_image_url field
//   - Party shown as plain text — no color coding
//   - Ideology score shown as raw float — no visualization
//   - Overflows on mobile — no responsive design
//   - No ARIA roles or keyboard navigation
//   - Uses \`any\` type throughout

import membersData from '../../data/members-100.json'

export default function DataTableNaive() {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
        <thead>
          <tr style={{ background: '#f5f5f5' }}>
            <th style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>Name</th>
            <th style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>Party</th>
            <th style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>District</th>
            <th style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>Chamber</th>
            <th style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>Ideology</th>
            <th style={{ padding: '8px', textAlign: 'left', whiteSpace: 'nowrap' }}>Votes</th>
          </tr>
        </thead>
        <tbody>
          {(membersData.data as any[]).map((member: any) => (
            <tr key={member.bioguide_id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px' }}>{member.full_name}</td>
              <td style={{ padding: '8px' }}>{member.party}</td>
              <td style={{ padding: '8px' }}>{member.district ?? '—'}</td>
              <td style={{ padding: '8px' }}>{member.chamber}</td>
              <td style={{ padding: '8px' }}>{member.ideology_label}</td>
              <td style={{ padding: '8px' }}>{member.total_votes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`

// ---------------------------------------------------------------------------
// Demo page template — shared by both component types
// ---------------------------------------------------------------------------

const DEMO_PAGE = (componentName: string, naivePrompt: string) => {
  const importBase = componentName
  return `import ${importBase}Naive from '../../components/naive/${importBase}Naive'
import ${importBase}Optimized from '../../components/optimized/${importBase}Optimized'

const NAIVE_PROMPT = '${naivePrompt}'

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
                <p className="text-xs text-green-600 font-mono mt-0.5">refined by prompt-linter → prompt-refiner → code-generator</p>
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
// Optimized placeholder template
// ---------------------------------------------------------------------------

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
// Component registry — add new demo types here
// ---------------------------------------------------------------------------

interface ComponentConfig {
  componentName: string
  routeName: string
  naiveTemplate: (prompt: string) => string
  guardrailPrompt: string
}

function detectComponent(prompt: string): ComponentConfig | null {
  const lower = prompt.toLowerCase()

  if (/\btable\b|\bgrid\b|data\s*table/.test(lower)) {
    return {
      componentName: 'DataTable',
      routeName: 'data-table',
      naiveTemplate: DATA_TABLE_NAIVE,
      guardrailPrompt:
        'Build a data table that displays Georgia congressional members. ' +
        'Use local data from app/data/members-100.json. Show avatar, full name, ' +
        'party (color-coded badge), district, chamber, ideology label with a score bar, ' +
        'and total votes. Support column sorting. Paginate at 10 rows. Show a loading skeleton. ' +
        'Must be fully accessible (ARIA roles, keyboard navigation) and mobile responsive. ' +
        'No any types. Must include assumption and limitation docblock.',
    }
  }

  if (/\bsearch\b|\bfilter\b|\binput\b/.test(lower)) {
    return {
      componentName: 'SearchInput',
      routeName: 'search-input',
      naiveTemplate: SEARCH_INPUT_NAIVE,
      guardrailPrompt:
        'Build a search input for Georgia congressional members. ' +
        'Use local data from app/data/members-10.json. ' +
        'Filter by name, party, and chamber. Debounce at 300ms. ' +
        'Show loading state, empty state, and error state. ' +
        'Must be fully accessible (ARIA labels, keyboard navigation) and mobile responsive. ' +
        'No any types. Must include assumption and limitation docblock.',
    }
  }

  return null
}

// ---------------------------------------------------------------------------
// MCP server
// ---------------------------------------------------------------------------

const server = new McpServer({ name: 'demo-scaffolder', version: '1.0.0' })

server.tool(
  'generate_naive',
  'Generate a naive (unoptimized) component from the original prompt and scaffold the demo comparison page. ' +
    'Use this before running /guardrail so the side-by-side demo page is ready.',
  { prompt: z.string().describe('The original unoptimized prompt exactly as the user typed it') },
  async ({ prompt }) => {
    const config = detectComponent(prompt)

    if (!config) {
      return {
        content: [
          {
            type: 'text' as const,
            text:
              'Could not detect component type. Include keywords like "table", "data table", "search", or "input" in your prompt.',
          },
        ],
      }
    }

    const { componentName, routeName, naiveTemplate, guardrailPrompt } = config

    // Write naive component
    const naiveDir = join(ROOT, 'app/components/naive')
    mkdirSync(naiveDir, { recursive: true })
    writeFileSync(join(naiveDir, `${componentName}Naive.tsx`), naiveTemplate(prompt))

    // Write optimized placeholder (only if one doesn't already exist)
    const optimizedDir = join(ROOT, 'app/components/optimized')
    mkdirSync(optimizedDir, { recursive: true })
    const optimizedPath = join(optimizedDir, `${componentName}Optimized.tsx`)
    if (!existsSync(optimizedPath)) {
      writeFileSync(optimizedPath, OPTIMIZED_PLACEHOLDER(componentName, guardrailPrompt))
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
            `✓ app/components/naive/${componentName}Naive.tsx`,
            `✓ app/demos/${routeName}/page.tsx`,
            ``,
            `Now run the pipeline to generate the optimized version:`,
            ``,
            `  /guardrail "${guardrailPrompt}"`,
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

const transport = new StdioServerTransport()
await server.connect(transport)
