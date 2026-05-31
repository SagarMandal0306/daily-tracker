'use client'

import { useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from 'recharts'
import type { Tracker, TrackerEntry } from '@/lib/types'

// ─── Design tokens ─────────────────────────────────────────────────────────
const GRID = 'rgba(255,255,255,0.05)'
const AXIS_TICK = { fontSize: 10, fill: '#8892aa', fontFamily: 'Inter,sans-serif' }
const AXIS_LINE = { stroke: 'rgba(255,255,255,0.06)' }

const C = {
  emerald: '#34d399',
  sky:     '#38bdf8',
  amber:   '#fbbf24',
  violet:  '#a78bfa',
  rose:    '#fb7185',
  muted:   'rgba(255,255,255,0.07)',
}

// ─── Tooltip ────────────────────────────────────────────────────────────────
interface TooltipEntry { color: string; name: string; value: number }

function DarkTooltip({
  active,
  payload,
  label,
  fmt,
}: {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string | number
  fmt?: (v: number) => string
}) {
  if (!active || !payload?.length) return null
  const labelStr = label != null ? String(label) : undefined
  return (
    <div className="chart-tooltip">
      {labelStr && <div className="chart-tooltip-label">{labelStr}</div>}
      {payload.map((p, i) => (
        <div key={i} className="chart-tooltip-row" style={{ color: p.color }}>
          <span>{p.name}:</span>
          <strong>{fmt ? fmt(p.value) : p.value}</strong>
        </div>
      ))}
    </div>
  )
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function groupByMonth(entries: TrackerEntry[]) {
  const map: Record<string, TrackerEntry[]> = {}
  entries.forEach((e) => {
    const key = e.entry_date.slice(0, 7)
    if (!map[key]) map[key] = []
    map[key].push(e)
  })
  return map
}

function shortMonth(month: string) {
  const [year, m] = month.split('-').map(Number)
  return new Date(year, m - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

function shortDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  })
}

// ─── Card wrapper ────────────────────────────────────────────────────────────
function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="chart-card">
      <p className="chart-title">{title}</p>
      {children}
    </div>
  )
}

// ─── CHECKBOX charts ─────────────────────────────────────────────────────────
export function CheckboxChart({ entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const activityData = useMemo(() => {
    const done = new Set(entries.filter((e) => Number(e.value) === 1).map((e) => e.entry_date))
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (29 - i))
      const ds = d.toISOString().split('T')[0]
      return { label: shortDate(ds), value: done.has(ds) ? 1 : 0 }
    })
  }, [entries])

  const monthlyData = useMemo(() => {
    const byMonth = groupByMonth(entries)
    return Object.keys(byMonth)
      .sort()
      .map((month) => {
        const [y, m] = month.split('-').map(Number)
        const days = new Date(y, m, 0).getDate()
        const completed = byMonth[month].filter((e) => Number(e.value) === 1).length
        return { label: shortMonth(month), percent: Math.round((completed / days) * 100), completed }
      })
  }, [entries])

  return (
    <div className="charts-grid">
      <ChartCard title="30-Day Activity">
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={activityData} barSize={8} barCategoryGap="15%">
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} interval={9} />
            <YAxis hide domain={[0, 1]} />
            <Tooltip
              content={(p) => (
                <DarkTooltip
                  active={p.active}
                  payload={p.payload as unknown as TooltipEntry[]}
                  label={p.label}
                  fmt={(v) => (v === 1 ? '✓ Done' : '– Not logged')}
                />
              )}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Status">
              {activityData.map((d, i) => (
                <Cell key={i} fill={d.value === 1 ? C.emerald : C.muted} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Monthly Consistency %">
        <ResponsiveContainer width="100%" height={190}>
          <ComposedChart data={monthlyData}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
            <YAxis
              domain={[0, 100]}
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
              width={32}
            />
            <Tooltip
              content={(p) => (
                <DarkTooltip
                  active={p.active}
                  payload={p.payload as unknown as TooltipEntry[]}
                  label={p.label}
                  fmt={(v) => `${v}%`}
                />
              )}
            />
            <ReferenceLine
              y={80}
              stroke="rgba(52,211,153,0.25)"
              strokeDasharray="4 4"
              label={{ value: '80%', fill: C.emerald, fontSize: 10, position: 'insideTopRight' }}
            />
            <Area
              type="monotone"
              dataKey="percent"
              fill="rgba(52,211,153,0.12)"
              stroke={C.emerald}
              strokeWidth={2}
              name="Consistency"
              dot={{ fill: C.emerald, r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: C.emerald }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

// ─── TIME charts ─────────────────────────────────────────────────────────────
export function TimeChart({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const sessionData = useMemo(
    () =>
      [...entries]
        .reverse()
        .slice(-60)
        .map((e) => ({ label: shortDate(e.entry_date), minutes: Number(e.value) })),
    [entries],
  )

  const monthlyData = useMemo(() => {
    const byMonth = groupByMonth(entries)
    return Object.keys(byMonth)
      .sort()
      .map((month) => {
        const total = byMonth[month].reduce((s, e) => s + Number(e.value), 0)
        return { label: shortMonth(month), hours: Math.round((total / 60) * 10) / 10, minutes: total }
      })
  }, [entries])

  return (
    <div className="charts-grid">
      <ChartCard title={`Session History${sessionData.length === 60 ? ' (last 60)' : ''}`}>
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={sessionData} barSize={8}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={36} tickFormatter={(v) => `${v}m`} />
            <Tooltip
              content={(p) => (
                <DarkTooltip
                  active={p.active}
                  payload={p.payload as unknown as TooltipEntry[]}
                  label={p.label}
                  fmt={(v) => `${v} min`}
                />
              )}
            />
            {tracker.goal_value && (
              <ReferenceLine
                y={tracker.goal_value}
                stroke="rgba(56,189,248,0.4)"
                strokeDasharray="4 4"
                label={{ value: `Goal ${tracker.goal_value}m`, fill: C.sky, fontSize: 10, position: 'insideTopRight' }}
              />
            )}
            <Bar dataKey="minutes" fill={C.sky} radius={[4, 4, 0, 0]} name="Duration" opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Monthly Hours">
        <ResponsiveContainer width="100%" height={190}>
          <ComposedChart data={monthlyData}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={36} tickFormatter={(v) => `${v}h`} />
            <Tooltip
              content={(p) => (
                <DarkTooltip
                  active={p.active}
                  payload={p.payload as unknown as TooltipEntry[]}
                  label={p.label}
                  fmt={(v) => `${v}h`}
                />
              )}
            />
            <Bar dataKey="hours" fill={C.sky} radius={[4, 4, 0, 0]} name="Hours" opacity={0.85} />
            <Line
              type="monotone"
              dataKey="hours"
              stroke={C.sky}
              strokeWidth={2}
              dot={false}
              name="Trend"
              opacity={0.5}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

// ─── MONEY charts ─────────────────────────────────────────────────────────────
export function MoneyChart({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const spendData = useMemo(
    () =>
      [...entries]
        .reverse()
        .slice(-60)
        .map((e) => ({ label: shortDate(e.entry_date), amount: Number(e.value) })),
    [entries],
  )

  const monthlyData = useMemo(() => {
    const byMonth = groupByMonth(entries)
    return Object.keys(byMonth)
      .sort()
      .map((month) => {
        const spent = byMonth[month].reduce((s, e) => s + Number(e.value), 0)
        return { label: shortMonth(month), spent }
      })
  }, [entries])

  const fmt = (v: number) => `₹${Number(v).toLocaleString('en-IN')}`

  return (
    <div className="charts-grid">
      <ChartCard title={`Expense History${spendData.length === 60 ? ' (last 60)' : ''}`}>
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={spendData} barSize={8}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `₹${v}`} />
            <Tooltip
              content={(p) => (
                <DarkTooltip active={p.active} payload={p.payload as unknown as TooltipEntry[]} label={p.label} fmt={fmt} />
              )}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]} name="Amount" opacity={0.85}>
              {spendData.map((d, i) => (
                <Cell key={i} fill={C.amber} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Monthly Spend vs Budget">
        <ResponsiveContainer width="100%" height={190}>
          <ComposedChart data={monthlyData}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `₹${v}`} />
            <Tooltip
              content={(p) => (
                <DarkTooltip active={p.active} payload={p.payload as unknown as TooltipEntry[]} label={p.label} fmt={fmt} />
              )}
            />
            {tracker.goal_value && (
              <ReferenceLine
                y={tracker.goal_value}
                stroke="rgba(251,191,36,0.45)"
                strokeDasharray="4 4"
                label={{
                  value: `Budget ₹${Number(tracker.goal_value).toLocaleString('en-IN')}`,
                  fill: C.amber,
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />
            )}
            <Bar dataKey="spent" radius={[4, 4, 0, 0]} name="Spent" opacity={0.85}>
              {monthlyData.map((d, i) => (
                <Cell
                  key={i}
                  fill={tracker.goal_value && d.spent > tracker.goal_value ? C.rose : C.amber}
                />
              ))}
            </Bar>
            <Line
              type="monotone"
              dataKey="spent"
              stroke={C.amber}
              strokeWidth={2}
              dot={false}
              name="Trend"
              opacity={0.4}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

// ─── NUMBER charts ────────────────────────────────────────────────────────────
export function NumberChart({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const valueData = useMemo(
    () =>
      [...entries]
        .reverse()
        .slice(-60)
        .map((e) => ({ label: shortDate(e.entry_date), value: Number(e.value) })),
    [entries],
  )

  const average = useMemo(
    () =>
      entries.length
        ? Math.round((entries.reduce((s, e) => s + Number(e.value), 0) / entries.length) * 10) / 10
        : 0,
    [entries],
  )

  const monthlyData = useMemo(() => {
    const byMonth = groupByMonth(entries)
    return Object.keys(byMonth)
      .sort()
      .map((month) => {
        const vals = byMonth[month].map((e) => Number(e.value))
        const total = vals.reduce((s, v) => s + v, 0)
        return {
          label: shortMonth(month),
          total,
          average: Math.round((total / vals.length) * 10) / 10,
        }
      })
  }, [entries])

  const unit = tracker.unit ?? ''
  const fmt = (v: number) => `${v}${unit ? ` ${unit}` : ''}`

  return (
    <div className="charts-grid">
      <ChartCard title={`Value History${valueData.length === 60 ? ' (last 60)' : ''}${unit ? ` · ${unit}` : ''}`}>
        <ResponsiveContainer width="100%" height={190}>
          <ComposedChart data={valueData}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={36} />
            <Tooltip
              content={(p) => (
                <DarkTooltip active={p.active} payload={p.payload as unknown as TooltipEntry[]} label={p.label} fmt={fmt} />
              )}
            />
            <ReferenceLine
              y={average}
              stroke="rgba(167,139,250,0.4)"
              strokeDasharray="4 4"
              label={{ value: `Avg ${average}`, fill: C.violet, fontSize: 10, position: 'insideTopRight' }}
            />
            {tracker.goal_value && (
              <ReferenceLine
                y={tracker.goal_value}
                stroke="rgba(167,139,250,0.25)"
                strokeDasharray="6 3"
                label={{ value: `Goal ${tracker.goal_value}`, fill: C.violet, fontSize: 10, position: 'insideBottomRight' }}
              />
            )}
            <Bar dataKey="value" fill={C.violet} radius={[4, 4, 0, 0]} name="Value" opacity={0.85} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Monthly Totals">
        <ResponsiveContainer width="100%" height={190}>
          <ComposedChart data={monthlyData}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={36} />
            <Tooltip
              content={(p) => (
                <DarkTooltip active={p.active} payload={p.payload as unknown as TooltipEntry[]} label={p.label} fmt={fmt} />
              )}
            />
            <Bar dataKey="total" fill={C.violet} radius={[4, 4, 0, 0]} name="Total" opacity={0.85} />
            <Line
              type="monotone"
              dataKey="average"
              stroke={C.violet}
              strokeWidth={2}
              dot={{ fill: C.violet, r: 3, strokeWidth: 0 }}
              name="Avg/entry"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
