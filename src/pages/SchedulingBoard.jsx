import React, { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { Api } from '../api/endpoints'
import GanttBoard from '../components/GanttBoard.jsx'
import ReschedulePreviewModal from '../components/ReschedulePreviewModal.jsx'

const HORIZON_DAYS = 14

export default function SchedulingBoard() {
  const [workCenters, setWorkCenters] = useState([])
  const [blocks, setBlocks] = useState([])
  const [pendingMove, setPendingMove] = useState(null) // { blockId, workCenterId, start, end, preview }
  const [simulationMode, setSimulationMode] = useState(false)
  const [autoScheduleResult, setAutoScheduleResult] = useState(null)

  const rangeStart = dayjs().startOf('day')
  const rangeEnd = rangeStart.add(HORIZON_DAYS, 'day')

  const loadBoard = () => {
    Api.workCenters.list().then((res) => setWorkCenters(res.data))
    Api.schedule.get(rangeStart.toISOString(), rangeEnd.toISOString()).then((res) => setBlocks(res.data))
  }

  useEffect(() => { loadBoard() }, [])

  /** FR-GANTT-05/06/07/08: dry-run first; commit directly if clean, else show the Impact Preview. */
  const handleDrop = async (blockId, workCenterId, newStart, newEnd) => {
    const dryRunRes = await Api.schedule.move(blockId, {
      plannedStart: newStart, plannedEnd: newEnd, workCenterId, dryRun: true
    })
    if (dryRunRes.data.conflicting) {
      setPendingMove({ blockId, workCenterId, newStart, newEnd, preview: dryRunRes.data })
    } else {
      await Api.schedule.move(blockId, {
        plannedStart: newStart, plannedEnd: newEnd, workCenterId, dryRun: false
      })
      loadBoard()
    }
  }

  const commitPendingMove = async () => {
    const { blockId, workCenterId, newStart, newEnd } = pendingMove
    await Api.schedule.move(blockId, {
      plannedStart: newStart, plannedEnd: newEnd, workCenterId, dryRun: false, overrideConflict: true
    })
    setPendingMove(null)
    loadBoard()
  }

  const discardPendingMove = () => setPendingMove(null) // frontend-only revert, no backend call (TDD 6.2 step 6)

  const runAutoSchedule = async () => {
    const unscheduledOperationIds = [] // in a full build: gathered from selected/unscheduled operations
    const res = await Api.schedule.autoSchedule({
      operationIds: unscheduledOperationIds,
      horizonStart: rangeStart.format('YYYY-MM-DD'),
      horizonDays: HORIZON_DAYS
    })
    setAutoScheduleResult(res.data)
  }

  return (
    <div>
      {simulationMode && (
        <div className="simulation-banner">SIMULATION MODE — no changes are written to SAP B1 until committed</div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, marginTop: simulationMode ? 10 : 0 }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          {rangeStart.format('DD MMM')} – {rangeEnd.format('DD MMM YYYY')} · {workCenters.length} work centers
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => setSimulationMode((v) => !v)}>
            {simulationMode ? 'Exit Simulation' : 'Simulate What-If'}
          </button>
          <button className="btn btn-primary" onClick={runAutoSchedule}>Auto-Schedule</button>
        </div>
      </div>

      <GanttBoard
        workCenters={workCenters}
        blocks={blocks}
        rangeStart={rangeStart.toISOString()}
        days={HORIZON_DAYS}
        onDrop={handleDrop}
      />

      {autoScheduleResult && (
        <div className="card" style={{ marginTop: 16 }}>
          <h4 style={{ marginTop: 0 }}>Proposed Auto-Schedule Layout (review before commit)</h4>
          <table className="grid">
            <thead><tr><th>Operation</th><th>Work Center</th><th>Proposed Start</th><th>Hours</th></tr></thead>
            <tbody>
              {autoScheduleResult.map((a) => (
                <tr key={a.operationId}>
                  <td>{a.operationId}</td>
                  <td>{a.workCenterId}</td>
                  <td>{a.startDay}</td>
                  <td>{a.hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ReschedulePreviewModal
        preview={pendingMove?.preview}
        onCommit={commitPendingMove}
        onDiscard={discardPendingMove}
      />
    </div>
  )
}
