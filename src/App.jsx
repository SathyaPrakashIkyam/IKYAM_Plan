import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './layout/Sidebar.jsx'
import Topbar from './layout/Topbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import WorkCenters from './pages/WorkCenters.jsx'
import OrderSync from './pages/OrderSync.jsx'
import SchedulingBoard from './pages/SchedulingBoard.jsx'
import Rccp from './pages/Rccp.jsx'
import ShopFloor from './pages/ShopFloor.jsx'

const TITLES = {
  '/dashboard': 'Planning Dashboard',
  '/work-centers': 'Work Centers & Capacity Calendar',
  '/order-sync': 'Order Sync',
  '/scheduling-board': 'Scheduling Board',
  '/rccp': 'Rough-Cut Capacity Planning',
  '/shop-floor': 'Shop Floor Execution'
}

export default function App() {
  const path = window.location.pathname
  const title = TITLES[path] || 'IkyamPlan'

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title={title} />
        <div className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/work-centers" element={<WorkCenters />} />
            <Route path="/order-sync" element={<OrderSync />} />
            <Route path="/scheduling-board" element={<SchedulingBoard />} />
            <Route path="/rccp" element={<Rccp />} />
            <Route path="/shop-floor" element={<ShopFloor />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
