import React from 'react'

export default function Topbar({ title }) {
  return (
    <div className="topbar">
      <h1>{title}</h1>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        SAP B1 connected &middot; last sync a few minutes ago
      </div>
    </div>
  )
}
