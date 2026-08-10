import React from 'react'
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/work-centers', label: 'Work Centers' },
  { to: '/order-sync', label: 'Order Sync' },
  { to: '/scheduling-board', label: 'Scheduling Board' },
  { to: '/rccp', label: 'RCCP' },
  { to: '/shop-floor', label: 'Shop Floor' }
]

export default function Sidebar() {
  return (
    <div className="sidebar">
      <div className="brand">IkyamPlan</div>
      <nav>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
