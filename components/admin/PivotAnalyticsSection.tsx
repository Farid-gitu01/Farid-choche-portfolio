'use client'

import { useMemo, useState } from 'react'
import {
  computePivotTableRows,
  type AdminAnalyticsRange,
  type PivotDimension,
} from '@/lib/admin-analytics'
import type { AdminOverviewDataset } from '@/lib/admin-demo-data'
import { ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS } from '@/components/admin/AdminUI'
import { ArrowUpDown, Filter, Search, Table2 } from 'lucide-react'

const DIMENSIONS: Array<{ id: PivotDimension; label: string }> = [
  { id: 'projects_status', label: 'Projects by Status' },
  { id: 'inquiries_status', label: 'Inquiries by Status' },
  { id: 'goals_status', label: 'Goals by Status' },
  { id: 'milestones_completion', label: 'Milestones by Completion' },
  { id: 'learning_track', label: 'Learning Progress by Track' },
  { id: 'daily_targets_completion', label: 'Daily Targets by Completion' },
]

export default function PivotAnalyticsSection({
  dataset,
  range,
}: {
  dataset: AdminOverviewDataset
  range: AdminAnalyticsRange
}) {
  const [dimension, setDimension] = useState<PivotDimension>('projects_status')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [trackFilter, setTrackFilter] = useState<string>('ALL')
  const [search, setSearch] = useState<string>('')
  const [sortBy, setSortBy] = useState<'count' | 'group'>('count')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const baseRows = useMemo(
    () =>
      computePivotTableRows(dataset, dimension, {
        range,
        statusFilter,
        trackFilter,
        search,
      }),
    [dataset, dimension, range, statusFilter, trackFilter, search]
  )

  const sortedRows = useMemo(() => {
    const copy = [...baseRows]
    copy.sort((a, b) => {
      if (sortBy === 'group') {
        return sortDir === 'asc'
          ? a.group.localeCompare(b.group)
          : b.group.localeCompare(a.group)
      }
      return sortDir === 'asc' ? a.count - b.count : b.count - a.count
    })
    return copy
  }, [baseRows, sortBy, sortDir])

  const statusOptions = useMemo(() => {
    const allForDim = computePivotTableRows(dataset, dimension, { range })
    return ['ALL', ...Array.from(new Set(allForDim.map((r) => r.status)))]
  }, [dataset, dimension, range])

  const totalCount = useMemo(
    () => sortedRows.reduce((s, r) => s + r.count, 0),
    [sortedRows]
  )

  const toggleSort = (col: 'count' | 'group') => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(col)
      setSortDir(col === 'count' ? 'desc' : 'asc')
    }
  }

  return (
    <section className={ADMIN_CARD_CLASS} aria-label="Pivot-style analytics breakdown">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
            <Table2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
            Grouped Pivot Analytics
          </h3>
          <p className="text-xs text-[#A3A3A3] mt-0.5">
            Live cross-tabulations derived strictly from stored Firebase &amp; learner records
          </p>
        </div>

        {/* Dimension Pills */}
        <div className="flex flex-wrap gap-1.5">
          {DIMENSIONS.map((dim) => {
            const active = dimension === dim.id
            return (
              <button
                key={dim.id}
                type="button"
                onClick={() => {
                  setDimension(dim.id)
                  setStatusFilter('ALL')
                  setTrackFilter('ALL')
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFD600] text-[#090909] font-semibold'
                    : 'bg-[#242424] border border-[#303030] text-[#A3A3A3] hover:text-[#FFFFFF] hover:border-[#FFD600]/40'
                }`}
              >
                {dim.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#A3A3A3] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search pivot breakdown"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter group, category, or detail..."
            className={`${ADMIN_INPUT_CLASS} pl-9`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#A3A3A3] shrink-0" aria-hidden="true" />
          <select
            aria-label="Filter pivot by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          >
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st === 'ALL' ? 'All Statuses' : `Status: ${st}`}
              </option>
            ))}
          </select>
        </div>

        {dimension === 'learning_track' ? (
          <select
            aria-label="Filter pivot by learning track"
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          >
            <option value="ALL">All Tracks</option>
            <option value="mern">MERN / Full-Stack</option>
            <option value="dsa">DSA with C++</option>
            <option value="cs_fundamentals">CS Fundamentals</option>
            <option value="admin">Admin Roadmaps</option>
          </select>
        ) : dimension === 'daily_targets_completion' ? (
          <select
            aria-label="Filter pivot by target track"
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          >
            <option value="ALL">All Target Tracks</option>
            <option value="MERN">MERN</option>
            <option value="DSA">DSA</option>
            <option value="Project">Project</option>
            <option value="Revision">Revision</option>
          </select>
        ) : (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#090909] border border-[#303030] text-xs font-mono text-[#A3A3A3] flex items-center justify-between">
            <span>Window</span>
            <span className="text-[#FFD600] font-bold uppercase">{range}</span>
          </div>
        )}
      </div>

      {/* Responsive Pivot Table */}
      <div className="overflow-x-auto rounded-xl border border-[#303030] bg-[#090909]">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-[#303030] bg-[#111111] text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3]">
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => toggleSort('group')}
                  className="inline-flex items-center gap-1.5 hover:text-[#FFD600] cursor-pointer"
                >
                  Segment
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('count')}
                  className="inline-flex items-center gap-1.5 hover:text-[#FFD600] cursor-pointer"
                >
                  Count
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4 w-44">Share %</th>
              <th className="py-3 px-4">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#303030]/70 text-xs">
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 px-4 text-center text-[#A3A3A3]">
                  No records match the selected pivot filters.
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#1B1B1B] transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-[#FFFFFF]">{row.group}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#A3A3A3]">
                    {row.category}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${
                        row.alertTone
                          ? 'bg-[#FF3333]/15 border-[#FF3333]/40 text-[#FF3333]'
                          : 'bg-[#242424] border-[#303030] text-[#FFFFFF]'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-[#FFFFFF] tabular-nums">
                    {row.count}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[#242424] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            row.alertTone ? 'bg-[#FF3333]' : 'bg-[#FFD600]'
                          }`}
                          style={{ width: `${row.pctOfTotal}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#A3A3A3] w-9 text-right tabular-nums">
                        {row.pctOfTotal}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#A3A3A3]">{row.detail}</td>
                </tr>
              ))
            )}
          </tbody>
          {sortedRows.length > 0 && (
            <tfoot>
              <tr className="border-t border-[#303030] bg-[#111111] text-xs font-mono">
                <td colSpan={3} className="py-3 px-4 font-bold text-[#FFFFFF] uppercase">
                  Total ({sortedRows.length} groups)
                </td>
                <td className="py-3 px-4 text-right font-bold text-[#FFD600] tabular-nums">
                  {totalCount}
                </td>
                <td className="py-3 px-4 font-bold text-[#A3A3A3]">100%</td>
                <td className="py-3 px-4 text-[#A3A3A3]">Aggregated real-time count</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}
