import Link from 'next/link'

const demos = [
  {
    name: 'Search Input',
    route: '/demos/search-input',
    naivePrompt: 'Build a search input for members data.',
    description: 'No debounce, no a11y, no empty/error states vs. a fully accessible, debounced search with loading feedback.',
  },
  {
    name: 'Data Table',
    route: '/demos/data-table',
    naivePrompt: 'Build a data table for members data.',
    description: 'Raw HTML table with no sorting or images vs. sortable, paginated, accessible table with avatars and party badges.',
  },
]

export default function DemosIndex() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Guardrail Demos</h1>
        <p className="text-gray-500 mb-8">
          Each demo shows what a vague prompt produces (left) vs. what the guardrail pipeline produces (right).
        </p>

        <div className="flex flex-col gap-4">
          {demos.map(demo => (
            <Link key={demo.route} href={demo.route}>
              <div className="bg-white rounded-xl border border-gray-200 p-6 hover:border-gray-400 hover:shadow-sm transition-all cursor-pointer">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{demo.name}</h2>
                    <p className="text-sm text-gray-500 mt-1">{demo.description}</p>
                    <div className="mt-3 inline-flex items-center gap-2 rounded-md bg-gray-100 px-3 py-1">
                      <span className="text-xs text-gray-400 font-mono">naive prompt:</span>
                      <span className="text-xs text-gray-600 font-mono">&quot;{demo.naivePrompt}&quot;</span>
                    </div>
                  </div>
                  <span className="text-gray-300 text-xl mt-1">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
