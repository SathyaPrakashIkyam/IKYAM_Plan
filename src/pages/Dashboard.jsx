import React, { useEffect, useState } from 'react'
import { Api } from '../api/endpoints'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    Api.dashboardSummary()
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <div className="card">Could not load dashboard: {error}</div>
  if (!summary) return <div className="card">Loading dashboard...</div>

  return (
    <div>
      {/* FR-DASH-01: KPI summary cards */}
      <div className="kpi-row">
        <Kpi label="Orders due this week" value={summary.ordersDueThisWeek} />
        <Kpi label="Cross-order conflicts" value={summary.crossOrderConflictCount} accent="var(--red)" />
        <Kpi label="On-time adherence" value={`${Number(summary.onTimeAdherencePct).toFixed(1)}%`} />
        <Kpi label="Awaiting SAP B1 sync" value={summary.ordersAwaitingSync} accent="var(--amber)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
        {/* FR-DASH-02/03: exceptions list with navigate-to action */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Exceptions</h3>
          <table className="grid">
            <thead>
              <tr>
                <th>Type</th>
                <th>Resource</th>
                <th>Detail</th>
                <th>Severity</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {summary.exceptions.length === 0 && (
                <tr><td colSpan={5} style={{ color: 'var(--text-muted)' }}>No open exceptions.</td></tr>
              )}
              {summary.exceptions.map((ex) => (
                <tr key={ex.id}>
                  <td>Cross-Order Conflict</td>
                  <td>{ex.workCenterId}</td>
                  <td>
                    {ex.committedHrs}h committed vs {ex.internalCapacityHrs}h available on {ex.conflictDate}
                    {' '}({Number(ex.loadPct).toFixed(0)}% load)
                  </td>
                  <td><SeverityBadge severity={ex.severity} /></td>
                  <td>
                    <a href={`/scheduling-board?workCenter=${ex.workCenterId}`} className="btn btn-secondary">
                      Open
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FR-DASH-04: resource utilization summary, flagged when over 100% */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Resource Utilization (this week)</h3>
          {Object.entries(summary.utilizationByWorkCenter).map(([name, pct]) => (
            <div key={name} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span>{name}</span>
                <span style={{ fontWeight: 600, color: pct > 100 ? 'var(--red)' : 'var(--text)' }}>
                  {Number(pct).toFixed(0)}%
                </span>
              </div>
              <div style={{ background: 'var(--grid-line)', borderRadius: 4, height: 8 }}>
                <div
                  style={{
                    width: `${Math.min(pct, 100)}%`,
                    background: pct > 100 ? 'var(--red)' : 'var(--green)',
                    height: 8,
                    borderRadius: 4
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Kpi({ label, value, accent }) {
  return (
    <div className="kpi-card" style={accent ? { borderLeftColor: accent } : undefined}>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  )
}

function SeverityBadge({ severity }) {
  const cls = severity === 'HIGH' ? 'red' : severity === 'MEDIUM' ? 'amber' : 'navy'
  return <span className={`badge ${cls}`}>{severity}</span>
}
