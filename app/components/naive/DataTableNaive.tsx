'use client'

import membersData from '../../data/members-15.json'
import { useState, useMemo } from 'react'

export default function DataTableNaive() {
  const [sortConfig, setSortConfig] = useState({
    key: 'full_name',
    direction: 'asc'
  })
  const [filterParty, setFilterParty] = useState('all')
  const [filterChamber, setFilterChamber] = useState('all')

  const filteredAndSortedData = useMemo(() => {
    let filtered = membersData.data

    if (filterParty !== 'all') {
      filtered = filtered.filter(member => member.party === filterParty)
    }

    if (filterChamber !== 'all') {
      filtered = filtered.filter(member => member.chamber === filterChamber)
    }

    const sorted = [...filtered].sort((a, b) => {
      const aValue = a[sortConfig.key as keyof typeof a]
      const bValue = b[sortConfig.key as keyof typeof b]

      if (aValue === null) return 1
      if (bValue === null) return -1

      if (typeof aValue === 'string') {
        return sortConfig.direction === 'asc'
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue))
      }

      return sortConfig.direction === 'asc'
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number)
    })

    return sorted
  }, [sortConfig, filterParty, filterChamber])

  const handleSort = (key: string) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    })
  }

  const parties = [...new Set(membersData.data.map(m => m.party))].sort()
  const chambers = [...new Set(membersData.data.map(m => m.chamber))].sort()

  return (
    <div className="w-full p-6">
      <h1 className="text-3xl font-bold mb-6">Members Data</h1>

      <div className="mb-6 flex gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Party</label>
          <select
            value={filterParty}
            onChange={(e) => setFilterParty(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="all">All Parties</option>
            {parties.map(party => (
              <option key={party} value={party}>{party}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Chamber</label>
          <select
            value={filterChamber}
            onChange={(e) => setFilterChamber(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="all">All Chambers</option>
            {chambers.map(chamber => (
              <option key={chamber} value={chamber}>{chamber}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('full_name')}>
                Name {sortConfig.key === 'full_name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('party')}>
                Party {sortConfig.key === 'party' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('chamber')}>
                Chamber {sortConfig.key === 'chamber' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('district')}>
                District {sortConfig.key === 'district' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('ideology_label')}>
                Ideology {sortConfig.key === 'ideology_label' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('ideology_score')}>
                Score {sortConfig.key === 'ideology_score' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('total_votes')}>
                Votes {sortConfig.key === 'total_votes' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedData.map((member) => (
              <tr key={member.bioguide_id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{member.full_name}</td>
                <td className="px-4 py-3">{member.party}</td>
                <td className="px-4 py-3">{member.chamber}</td>
                <td className="px-4 py-3">{member.district ?? '-'}</td>
                <td className="px-4 py-3">{member.ideology_label}</td>
                <td className="px-4 py-3">{member.ideology_score.toFixed(2)}</td>
                <td className="px-4 py-3">{member.total_votes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-gray-600">
        Showing {filteredAndSortedData.length} of {membersData.data.length} members
      </p>
    </div>
  )
}
