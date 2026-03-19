'use client'

// ⚠️  DEMO — Intentionally unoptimized. Generated from a vague prompt with no guardrails.
//
// Problems to spot:
//   - Filters on every keystroke — no debounce
//   - No loading state
//   - No empty state message
//   - No error handling
//   - No ARIA labels — screen readers cannot identify this input
//   - No keyboard navigation for results
//   - Not mobile responsive
//   - Uses `any` type throughout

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
