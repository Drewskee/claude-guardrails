'use client';

/**
 * Assumptions:
 *   - bioguide_id is unique per member and is safe to use as a React key
 *     after de-duplication via Map keyed on bioguide_id.
 *   - The JSON fixture at app/data/members-10.json exports an object with
 *     shape { success: boolean, data: Member[], meta: object }. We access
 *     the .data property to get the array.
 *   - Valid party values for badge styling are "Republican" and "Democratic".
 *     Any other value is treated as unrecognised and receives neutral styling.
 *   - The chamber field in the fixture uses "House of Representatives"; the
 *     column display shortens this to "House" for readability, matching the
 *     requirement that valid chamber values are "House" and "Senate".
 *   - The component is client-rendered (useState, useMemo, useCallback) and
 *     is intended for a Next.js App Router page with static JSON import.
 *   - Only full_name and party columns are sortable. chamber and district
 *     are display-only columns.
 *   - district is typed as number in the fixture; it is rendered as a string.
 *
 * Known Limitations:
 *   - No pagination or virtualisation; the fixture is 10 rows. This approach
 *     does not scale to thousands of rows without adding windowing.
 *   - No server-side sorting; all sorting is client-side via useMemo.
 *   - The component does not support column resizing or reordering.
 *   - Dark mode is not specifically handled beyond avoiding the anti-patterns
 *     that break it (phantom CSS tokens, var(--color-background) on surfaces).
 *   - The aria-live status region announces sort changes but does not announce
 *     the number of rows, since the row count never changes in this fixture.
 *
 * Anti-patterns explicitly avoided:
 *   - Array index as React key: bioguide_id is used after Map de-duplication.
 *   - useEffect for derived state: sorted rows are computed with useMemo.
 *   - Anonymous inline arrow functions as JSX event handlers: useCallback is
 *     used for all sort handlers with stable references.
 *   - Phantom CSS custom properties (--color-primary, --color-secondary,
 *     --color-accent, --color-muted, --color-border): none are referenced.
 *   - Hardcoded hex colors for semantic values: only Tailwind classes are used.
 *   - 500-weight Tailwind color classes on text over white backgrounds:
 *     text-red-700 and text-blue-700 are used instead.
 *   - <div onClick> instead of <button>: all interactive elements are
 *     <button type="button">.
 *   - Divitis: semantic <table>, <thead>, <tbody>, <tr>, <th>, <td> are used.
 *   - Skipped heading levels: no headings are used inside this component;
 *     the table caption serves as the accessible label.
 *   - Silent empty states: an empty dataset after de-duplication renders a
 *     visible error inside a role="alert" region.
 *   - style={{ backgroundColor: 'var(--color-background)' }} on any surface:
 *     bg-white is used for the table surface.
 */

import { useState, useMemo, useCallback } from 'react';
import membersJson from '@/app/data/members-10.json';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Member {
  bioguide_id: string;
  voter_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  party: string;
  abbreviated_state: string;
  district: number;
  chamber: string;
  profile_image_url: string;
  official_website_url: string;
  leadership: string;
  ideology_score: number;
  ideology_percentile: number;
  ideology_label: string;
  total_votes: number;
}

type SortableColumn = 'full_name' | 'party';
type SortDirection = 'ascending' | 'descending';

interface SortState {
  column: SortableColumn;
  direction: SortDirection;
}

// ---------------------------------------------------------------------------
// Column configuration
// ---------------------------------------------------------------------------

interface ColumnDef {
  key: string;
  label: string;
  sortable: boolean;
}

const COLUMNS: readonly ColumnDef[] = [
  { key: 'full_name', label: 'Full Name', sortable: true },
  { key: 'party', label: 'Party', sortable: true },
  { key: 'chamber', label: 'Chamber', sortable: false },
  { key: 'district', label: 'District', sortable: false },
] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Normalise chamber strings from the fixture to the short display values
 * specified in the requirements ("House" and "Senate").
 */
function normaliseChamber(raw: string): string {
  if (raw.toLowerCase().includes('house')) return 'House';
  if (raw.toLowerCase().includes('senate')) return 'Senate';
  return raw;
}

/**
 * Return Tailwind classes for a party badge.
 * Color is never the sole differentiator -- the text label is always visible.
 */
function partyBadgeClasses(party: string): string {
  switch (party) {
    case 'Republican':
      return 'bg-red-100 text-red-700';
    case 'Democratic':
      return 'bg-blue-100 text-blue-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function DataTableOptimized() {
  // -- Data ingestion & de-duplication -------------------------------------
  const rawMembers: Member[] = (membersJson as { data: Member[] }).data ?? [];

  const members = useMemo<Member[]>(() => {
    return Array.from(
      new Map(rawMembers.map((m) => [m.bioguide_id, m])).values(),
    );
  }, [rawMembers]);

  // -- Sort state ----------------------------------------------------------
  const [sort, setSort] = useState<SortState>({
    column: 'full_name',
    direction: 'ascending',
  });

  const handleSort = useCallback(
    (column: SortableColumn) => {
      setSort((prev) => {
        if (prev.column === column) {
          return {
            column,
            direction:
              prev.direction === 'ascending' ? 'descending' : 'ascending',
          };
        }
        return { column, direction: 'ascending' };
      });
    },
    [],
  );

  // Stable per-column callbacks so the JSX never receives an anonymous arrow.
  const handleSortFullName = useCallback(() => handleSort('full_name'), [handleSort]);
  const handleSortParty = useCallback(() => handleSort('party'), [handleSort]);

  const sortHandlers: Record<SortableColumn, () => void> = useMemo(
    () => ({
      full_name: handleSortFullName,
      party: handleSortParty,
    }),
    [handleSortFullName, handleSortParty],
  );

  // -- Sorted rows ---------------------------------------------------------
  const sortedMembers = useMemo<Member[]>(() => {
    const multiplier = sort.direction === 'ascending' ? 1 : -1;
    return [...members].sort((a, b) => {
      const aVal = a[sort.column];
      const bVal = b[sort.column];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return aVal.localeCompare(bVal) * multiplier;
      }
      return 0;
    });
  }, [members, sort]);

  // -- Friendly label for the live region ----------------------------------
  const sortAnnouncement = useMemo(() => {
    const columnLabel = sort.column === 'full_name' ? 'full name' : sort.column;
    return `Sorted by ${columnLabel}, ${sort.direction}`;
  }, [sort]);

  // -- Error guard: empty data after de-duplication ------------------------
  if (members.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div
          role="alert"
          className="bg-white border border-gray-200 rounded-xl p-8 text-sm text-red-700 max-w-md text-center"
        >
          No member data available. The data source is empty or could not be
          loaded.
        </div>
      </div>
    );
  }

  // -- Render --------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Live region for screen reader sort announcements */}
        <div
          role="status"
          aria-live="polite"
          className="sr-only"
        >
          {sortAnnouncement}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full border-collapse">
            <caption className="px-6 py-4 text-left text-sm font-medium text-gray-700">
              Members of Congress — sortable by name and party
            </caption>

            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                {COLUMNS.map((col) => {
                  const isActive = sort.column === col.key;
                  const ariaSortValue: 'ascending' | 'descending' | 'none' =
                    col.sortable
                      ? isActive
                        ? sort.direction
                        : 'none'
                      : 'none';

                  return (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={col.sortable ? ariaSortValue : undefined}
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={sortHandlers[col.key as SortableColumn]}
                          className="inline-flex items-center gap-1 min-h-[44px] px-1 -mx-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors hover:text-gray-900 cursor-pointer"
                        >
                          {col.label}
                          {isActive && (
                            <span aria-hidden="true" className="text-sm">
                              {sort.direction === 'ascending' ? '\u25B2' : '\u25BC'}
                            </span>
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {sortedMembers.map((member) => (
                <tr
                  key={member.bioguide_id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-gray-900 whitespace-nowrap">
                    {member.full_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${partyBadgeClasses(member.party)}`}
                    >
                      {member.party}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 whitespace-nowrap">
                    {normaliseChamber(member.chamber)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {String(member.district)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
