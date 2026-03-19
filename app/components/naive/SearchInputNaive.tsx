'use client'

import { useState, useMemo } from 'react'
import membersData from '../../data/members-10.json'

interface Member {
  bioguide_id: string
  full_name: string
  party: string
  district: number | null
  chamber: string
}

export default function SearchInputNaive() {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredMembers = useMemo(() => {
    if (!searchTerm.trim()) {
      return []
    }

    const lowerSearchTerm = searchTerm.toLowerCase()

    return (membersData.data as Member[]).filter((member) => {
      const fullNameMatch = member.full_name
        .toLowerCase()
        .includes(lowerSearchTerm)
      const partyMatch = member.party.toLowerCase().includes(lowerSearchTerm)
      const chamberMatch = member.chamber.toLowerCase().includes(lowerSearchTerm)
      const bioguideMatch = member.bioguide_id
        .toLowerCase()
        .includes(lowerSearchTerm)

      return fullNameMatch || partyMatch || chamberMatch || bioguideMatch
    })
  }, [searchTerm])

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search members by name, party, chamber, or bioguide ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-3">
        {filteredMembers.length > 0 ? (
          filteredMembers.slice(0, 10).map((member) => (
            <div
              key={member.bioguide_id}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-semibold text-lg text-gray-900">
                {member.full_name}
              </h3>
              <div className="mt-2 space-y-1 text-sm text-gray-600">
                <p>
                  <span className="font-medium">Party:</span> {member.party}
                </p>
                <p>
                  <span className="font-medium">Chamber:</span> {member.chamber}
                </p>
                {member.district !== null && (
                  <p>
                    <span className="font-medium">District:</span>{' '}
                    {member.district}
                  </p>
                )}
                <p>
                  <span className="font-medium">ID:</span> {member.bioguide_id}
                </p>
              </div>
            </div>
          ))
        ) : searchTerm.trim() ? (
          <p className="text-center text-gray-500 py-8">No members found</p>
        ) : (
          <p className="text-center text-gray-400 py-8">
            Start typing to search members
          </p>
        )}
      </div>

      {filteredMembers.length > 10 && (
        <p className="text-center text-sm text-gray-500 mt-4">
          Showing 10 of {filteredMembers.length} results
        </p>
      )}
    </div>
  )
}
