import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import './Layout.css'

export default function Layout() {
  const { pathname } = useLocation()
  const isPos = pathname === '/orders/add'
  const isOrdersList = pathname === '/orders'
  const isEmployeesList = pathname === '/employees'
  const [pageSearch, setPageSearch] = useState('')
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    setPageSearch('')
    setMobileSidebarOpen(false) // Close sidebar on route change
  }, [pathname])

  const searchControlled = isPos || isOrdersList || isEmployeesList

  return (
    <div className="layout-root">
      <Sidebar 
        mobileOpen={mobileSidebarOpen} 
        onMobileClose={() => setMobileSidebarOpen(false)} 
      />
      
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div 
          className="sidebar-mobile-overlay fade-in" 
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <div className="layout-main">
        <Topbar
          isPos={isPos}
          isOrdersList={isOrdersList}
          isEmployeesList={isEmployeesList}
          searchValue={searchControlled ? pageSearch : undefined}
          onSearch={searchControlled ? setPageSearch : undefined}
          onMenuClick={() => setMobileSidebarOpen(true)}
        />
        <main className={`layout-body${isPos ? ' layout-body--pos' : ''}`}>
          <Outlet context={{ pageSearch }} />
        </main>
      </div>
    </div>
  )
}
