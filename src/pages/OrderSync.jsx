import React, { useEffect, useState } from 'react'
import { Api } from '../api/endpoints'

export default function OrderSync() {
  const [orders, setOrders] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [operations, setOperations] = useState([])
  const [syncing, setSyncing] = useState(false)

  const load = () => Api.orders.list().then((res) => setOrders(res.data))

  useEffect(() => { load() }, [])

  const toggleExpand = async (order) => {
    if (expanded === order.id) {
      setExpanded(null)
      return
    }
    const res = await Api.orders.operations(order.id)
    setOperations(res.data)
    setExpanded(order.id)
  }

  const syncNow = async () => {
    setSyncing(true)
    try {
      await Api.orders.syncNow()
      await load()
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Production Orders</h3>
        {/* FR-SYNC-04: on-demand sync in addition to the scheduled background sync */}
        <button className="btn btn-primary" onClick={syncNow} disabled={syncing}>
          {syncing ? 'Syncing…' : 'Sync Now'}
        </button>
      </div>

      <table className="grid">
        <thead>
          <tr>
            <th>SAP PO No.</th>
            <th>Item</th>
            <th>Qty</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Sync</th>
            <th>Schedule</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <React.Fragment key={o.id}>
              <tr onClick={() => toggleExpand(o)} style={{ cursor: 'pointer' }}>
                <td>{o.sapPoNo}</td>
                <td>{o.itemName || o.itemCode}</td>
                <td>{o.quantity}</td>
                <td>{o.dueDate}</td>
                <td>{o.status}</td>
                <td><span className={`badge ${o.syncState === 'SYNCED' ? 'b1' : 'amber'}`}>{o.syncState}</span></td>
                <td>
                  <span className={`badge ${
                    o.scheduleState === 'SCHEDULED' ? 'green'
                    : o.scheduleState === 'IN_PROGRESS' ? 'amber'
                    : 'navy'
                  }`}>{o.scheduleState}</span>
                </td>
              </tr>
              {expanded === o.id && (
                <tr>
                  <td colSpan={7} style={{ background: 'var(--grid-header)' }}>
                    {/* FR-SYNC-05: expand to view operations, select unscheduled ones, send to board */}
                    <table className="grid" style={{ margin: '6px 0' }}>
                      <thead>
                        <tr>
                          <th>Seq</th><th>Operation</th><th>Allocation Method</th><th>Planned Qty</th><th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {operations.map((op) => (
                          <tr key={op.id}>
                            <td>{op.routeSequence}</td>
                            <td>{op.operationName}</td>
                            <td>{op.allocationMethod}</td>
                            <td>{op.plannedQty}</td>
                            <td>
                              <a className="btn btn-secondary" href={`/scheduling-board?operation=${op.id}`}>
                                Send to Board
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
