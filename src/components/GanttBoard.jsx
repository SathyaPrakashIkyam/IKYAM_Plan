import React, { useMemo, useRef, useState } from 'react'
import dayjs from 'dayjs'

const DAY_WIDTH = 80

/**
 * Custom drag/snap/collision Gantt board (TDD 3: "Custom drag/snap/collision logic
 * layered on top" over the base component). Each row = a work center; each block =
 * a scheduled operation positioned/sized by planned start/end (FR-GANTT-01/02/03).
 *
 * Drag handling: on mouse-up the block snaps to the nearest day boundary client-side
 * (FR-GANTT-05), then the parent's onDrop callback runs the server-side dry-run check
 * before any commit (TDD 6.2 step 2-3).
 */
export default function GanttBoard({ workCenters, blocks, rangeStart, days, onDrop }) {
  const [dragState, setDragState] = useState(null) // { blockId, workCenterId, startOffsetDays, currentOffsetDays }
  const trackRefs = useRef({})

  const dayColumns = useMemo(
    () => Array.from({ length: days }, (_, i) => dayjs(rangeStart).add(i, 'day')),
    [rangeStart, days]
  )

  const blocksByWorkCenter = useMemo(() => {
    const map = {}
    for (const wc of workCenters) map[wc.id] = []
    for (const b of blocks) {
      if (!map[b.workCenterId]) map[b.workCenterId] = []
      map[b.workCenterId].push(b)
    }
    return map
  }, [workCenters, blocks])

  const offsetForDate = (dateIso) => dayjs(dateIso).diff(dayjs(rangeStart), 'day', true)

  const startDrag = (e, block) => {
    e.preventDefault()
    setDragState({
      blockId: block.id,
      workCenterId: block.workCenterId,
      originStart: block.plannedStart,
      originEnd: block.plannedEnd,
      startX: e.clientX,
      deltaDays: 0
    })
  }

  const onMouseMove = (e) => {
    if (!dragState) return
    const deltaPx = e.clientX - dragState.startX
    const deltaDays = Math.round(deltaPx / DAY_WIDTH)
    setDragState((prev) => ({ ...prev, deltaDays }))
  }

  const onMouseUp = () => {
    if (!dragState) return
    const durationMs = dayjs(dragState.originEnd).diff(dayjs(dragState.originStart))
    const newStart = dayjs(dragState.originStart).add(dragState.deltaDays, 'day')
    const newEnd = newStart.add(durationMs, 'millisecond')
    if (dragState.deltaDays !== 0) {
      onDrop(dragState.blockId, dragState.workCenterId, newStart.toISOString(), newEnd.toISOString())
    }
    setDragState(null)
  }

  return (
    <div className="gantt-wrapper" onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
      {/* Header row: day-level timeline */}
      <div className="gantt-row" style={{ background: 'var(--grid-header)' }}>
        <div className="gantt-row-label" style={{ background: 'var(--grid-header)' }}>Work Center</div>
        <div className="gantt-track" style={{ display: 'flex', width: days * DAY_WIDTH }}>
          {dayColumns.map((d) => (
            <div key={d.format('YYYY-MM-DD')} style={{
              width: DAY_WIDTH, textAlign: 'center', fontSize: '0.72rem',
              borderRight: '1px solid var(--grid-line)', padding: '10px 0', color: 'var(--text-muted)'
            }}>
              {d.format('DD MMM')}
            </div>
          ))}
        </div>
      </div>

      {workCenters.map((wc) => (
        <div className="gantt-row" key={wc.id}>
          <div className="gantt-row-label">
            <strong>{wc.name}</strong>
            <span style={{ color: 'var(--text-muted)' }}>{wc.b1ResourceCode}</span>
          </div>
          <div className="gantt-track" style={{ width: days * DAY_WIDTH }}>
            {(blocksByWorkCenter[wc.id] || []).map((b) => {
              const isDragging = dragState?.blockId === b.id
              const offsetDays = offsetForDate(b.plannedStart) + (isDragging ? dragState.deltaDays : 0)
              const widthDays = Math.max(dayjs(b.plannedEnd).diff(dayjs(b.plannedStart), 'day', true), 0.3)
              return (
                <div
                  key={b.id}
                  className={`gantt-block ${b.status}`}
                  style={{
                    left: offsetDays * DAY_WIDTH,
                    width: widthDays * DAY_WIDTH - 4,
                    opacity: isDragging ? 0.8 : 1
                  }}
                  onMouseDown={(e) => startDrag(e, b)}
                  title={`${b.operationId} · ${b.status}`}
                >
                  {b.operationId?.slice(0, 8)} · {b.status}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
