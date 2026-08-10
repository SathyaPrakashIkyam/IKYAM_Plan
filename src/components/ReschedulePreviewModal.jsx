import React from 'react'

/**
 * FR-GANTT-06/07: shown when a drag would create a cross-order capacity conflict.
 * The user must explicitly Commit (finalizing + write-back) or Discard (revert)
 * from here — a conflicting drag is never committed automatically.
 */
export default function ReschedulePreviewModal({ preview, onCommit, onDiscard }) {
  if (!preview) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Reschedule Impact Preview</h3>
        <p style={{ fontSize: '0.85rem' }}>
          This move would push committed load on this resource to{' '}
          <strong>{Number(preview.loadPct).toFixed(0)}%</strong> of internal capacity
          ({Number(preview.committedHrs).toFixed(1)}h committed vs{' '}
          {Number(preview.internalCapacityHrs).toFixed(1)}h available) — a condition SAP B1's
          per-order allocation would not itself detect.
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {preview.conflictingBlockIds.length} conflicting operation(s) on this resource/day.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button className="btn btn-secondary" onClick={onDiscard}>Discard</button>
          <button className="btn btn-primary" onClick={onCommit}>Commit Anyway</button>
        </div>
      </div>
    </div>
  )
}
