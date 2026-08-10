import React, { useEffect, useState } from 'react'
import { Api } from '../api/endpoints'

const CURRENT_OPERATOR_ID = localStorage.getItem('ikyamplan_user_id') || 'demo-operator'

/** FRD 4.6 Shop Floor Execution: FR-SF-01..05 */
export default function ShopFloor() {
  const [queue, setQueue] = useState([])
  const [downtimeReason, setDowntimeReason] = useState('')

  const load = () => Api.shopFloor.queue(CURRENT_OPERATOR_ID).then((res) => setQueue(res.data)).catch(() => setQueue([]))

  useEffect(() => { load() }, [])

  const start = async (blockId) => { await Api.shopFloor.start(blockId, CURRENT_OPERATOR_ID); load() }
  const pause = async (logId) => { await Api.shopFloor.pause(logId, downtimeReason || 'UNSPECIFIED'); load() }
  const resume = async (logId) => { await Api.shopFloor.resume(logId); load() }
  const complete = async (logId) => { await Api.shopFloor.complete(logId); load() }

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>My Queue — Current Shift</h3>

      <div className="form-row" style={{ maxWidth: 320, marginBottom: 16 }}>
        <label>Downtime reason (used on Pause)</label>
        <select value={downtimeReason} onChange={(e) => setDowntimeReason(e.target.value)}>
          <option value="">Select reason…</option>
          <option value="MATERIAL_SHORTAGE">Material shortage</option>
          <option value="MACHINE_SETUP">Machine setup</option>
          <option value="BREAK">Scheduled break</option>
          <option value="QUALITY_HOLD">Quality hold</option>
        </select>
      </div>

      <table className="grid">
        <thead>
          <tr><th>Operation</th><th>Status</th><th>Started</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {queue.length === 0 && (
            <tr><td colSpan={4} style={{ color: 'var(--text-muted)' }}>No operations queued.</td></tr>
          )}
          {queue.map((log) => (
            <tr key={log.id}>
              <td>{log.scheduleBlockId?.slice(0, 8)}</td>
              <td><span className={`badge ${statusColor(log.status)}`}>{log.status}</span></td>
              <td>{log.startTs ? new Date(log.startTs).toLocaleTimeString() : '—'}</td>
              <td style={{ display: 'flex', gap: 6 }}>
                {log.status === 'QUEUED' && <button className="btn btn-primary" onClick={() => start(log.scheduleBlockId)}>Start</button>}
                {log.status === 'RUNNING' && <button className="btn btn-secondary" onClick={() => pause(log.id)}>Pause</button>}
                {log.status === 'PAUSED' && <button className="btn btn-secondary" onClick={() => resume(log.id)}>Resume</button>}
                {(log.status === 'RUNNING' || log.status === 'PAUSED') && (
                  <button className="btn btn-primary" onClick={() => complete(log.id)}>Complete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function statusColor(status) {
  if (status === 'RUNNING') return 'green'
  if (status === 'PAUSED') return 'amber'
  if (status === 'COMPLETE') return 'navy'
  return 'b1'
}
