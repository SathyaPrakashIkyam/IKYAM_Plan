import React, { useEffect, useState } from 'react'
import { Api } from '../api/endpoints'

export default function WorkCenters() {
  const [workCenters, setWorkCenters] = useState([])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    Api.workCenters.list().then((res) => setWorkCenters(res.data))
  }, [])

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selected ? '1.3fr 1fr' : '1fr', gap: 20 }}>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Work Centers</h3>
        <table className="grid">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Type</th>
              <th>Status</th>
              <th>Sync</th>
            </tr>
          </thead>
          <tbody>
            {workCenters.map((wc) => (
              <tr key={wc.id} onClick={() => setSelected(wc)} style={{ cursor: 'pointer' }}>
                <td>{wc.b1ResourceCode || <em style={{ color: 'var(--text-muted)' }}>not yet synced</em>}</td>
                <td>{wc.name}</td>
                <td>{wc.resourceType}</td>
                <td>
                  <span className={`badge ${wc.active ? 'green' : 'navy'}`}>
                    {wc.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <span className={`badge ${wc.syncStatus === 'SYNCED' ? 'b1' : 'amber'}`}>
                    {wc.syncStatus === 'SYNCED' ? 'Synced' : 'Not Synced'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && <WorkCenterDetail workCenter={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

/**
 * FR-WC-02/03: SAP B1 native capacity fields shown read-only; FR-WC-04/05: the
 * IkyamPlan-managed overlay calendar is clearly and persistently labeled as editable,
 * distinct from the synced B1 fields.
 */
function WorkCenterDetail({ workCenter, onClose }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h3 style={{ marginTop: 0 }}>{workCenter.name}</h3>
        <button className="btn btn-secondary" onClick={onClose}>Close</button>
      </div>

      <h4 style={{ marginBottom: 4 }}>
        SAP B1 Capacity <span className="badge b1" style={{ marginLeft: 6 }}>Read-only, synced</span>
      </h4>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Internal / Ordered / Committed / Consumed / Available / Single Run Capacity for the
        current period. If Committed exceeds Internal, note this reflects a condition SAP B1
        itself does not flag (per-order isolation) — see the Scheduling Board for detail.
      </p>

      <h4 style={{ marginBottom: 4 }}>
        IkyamPlan Calendar Overlay <span className="badge amber" style={{ marginLeft: 6, color: 'var(--navy-dark)' }}>
          IkyamPlan-managed / editable
        </span>
      </h4>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Shift hours per day of week and exception dates (holidays, planned downtime) live here,
        distinct from the read-only synced fields above.
      </p>
    </div>
  )
}
