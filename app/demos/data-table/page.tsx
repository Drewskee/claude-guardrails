import DataTableNaive from '../../components/naive/DataTableNaive'
import DataTableOptimized from '../../components/optimized/DataTableOptimized'

const NAIVE_PROMPT = 'Build a data table for members data.'
const REFINED_PROMPT = 'Build a sortable data table component with columns for full_name, party, chamber, and district, sourced from app/data/members-10.json, where full_name and party columns are sortable, de-duplicated by bioguide_id, with WCAG 2.1 AA keyboard and screen reader support.'

export default function DataTableDemo() {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[1600px] mx-auto">
        <a href="/demos" className="text-sm text-gray-400 hover:text-gray-600 mb-6 inline-block">
          ← All demos
        </a>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Data Table</h1>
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
              <DataTableNaive />
            </div>
          </div>

          {/* Optimized */}
          <div className="flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-green-100 bg-green-50">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-green-800">Optimized — Pipeline Output</p>
                <p className="text-xs text-green-600 font-mono mt-0.5">{REFINED_PROMPT ? `"${REFINED_PROMPT}"` : 'refined by prompt-linter → prompt-refiner → code-generator'}</p>
              </div>
            </div>
            <div className="p-5 grow overflow-auto">
              <DataTableOptimized />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
