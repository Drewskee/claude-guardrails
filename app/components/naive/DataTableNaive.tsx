// ⚠️  DEMO — Intentionally unoptimized. Generated from a vague prompt with no guardrails.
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
//   - Uses `any` type throughout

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
