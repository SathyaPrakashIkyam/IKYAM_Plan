import React, { useEffect, useState } from 'react'
import { Api } from '../api/endpoints'

/** FRD 4.5: bucketed, period-level RCCP view - FR-RCCP-01..05 */
export default function Rccp() {
  const [buckets, setBuckets] = useState([])
  const [checkMode, setCheckMode] = useState('PERIOD') // FR-RCCP-03 toggle
  const [period, setPeriod] = useState('weekly')

  useEffect(() => {
    Api.rccp(period, 6, checkMode).then((res) => setBuckets(res.data))
  }, [period, checkMode])

  const byWorkCenter = buckets.reduce((acc, b) => {
    (acc[b.workCenterId] ||= []).push(b)
    return acc
  }, {})

  const overCapacityPeriods = buckets.filter((b) => Number(b.loadPct) > 100).length
  const avgUtilization = buckets.length
    ? buckets.reduce((sum, b) => sum + Number(b.loadPct), 0) / buckets.length
    : 0

  return (
    <div>
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="value">{Object.keys(byWorkCenter).length}</div>
          <div className="label">Work centers tracked</div>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: 'var(--red)' }}>
          <div className="value">{overCapacityPeriods}</div>
          <div className="label">Periods over 100%</div>
        </div>
        <div className="kpi-card">
          <div className="value">{avgUtilization.toFixed(0)}%</div>
          <div className="label">Avg utilization</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <select value={checkMode} onChange={(e) => setCheckMode(e.target.value)}>
              <option value="PERIOD">Period-oriented</option>
              <option value="CUMULATED">Cumulated</option>
            </select>
          </div>
        </div>

        <table className="grid">
          <thead>
            <tr>
              <th>Work Center</th>
              {[...new Set(buckets.map((b) => b.periodStart))].map((p) => <th key={p}>{p}</th>)}
            </tr>
          </thead>
          <tbody>
            {Object.entries(byWorkCenter).map(([wcId, rows]) => (
              <tr key={wcId}>
                <td>{wcId.slice(0, 8)}</td>
                {rows.map((r) => (
                  <td key={r.id}>
                    <div className={`badge ${colorFor(r.loadPct)}`}>
                      {Number(r.loadPct).toFixed(0)}%
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                      {Number(r.requirementHrs).toFixed(0)}h / {Number(r.availableHrs).toFixed(0)}h
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function colorFor(loadPct) {
  const v = Number(loadPct)
  if (v > 100) return 'red'
  if (v >= 85) return 'amber'
  return 'green'
}
