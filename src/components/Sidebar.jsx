import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import CoffeeLogo from './CoffeeLogo'
import './Sidebar.css'

const navItems = [
  { to: '/', icon: 'dashboard', label: 'Dashboard', exact: true },
  { to: '/orders', icon: 'shopping_cart', label: 'Orders' },
  { to: '/products', icon: 'inventory_2', label: 'Products' },
  { to: '/customers', icon: 'group', label: 'Customers' },
  { to: '/employees', icon: 'badge', label: 'Employees' },
  { to: '/payments', icon: 'payments', label: 'Payments' },
  { to: '/inventory', icon: 'inventory', label: 'Inventory' },
  { to: '/suppliers', icon: 'local_shipping', label: 'Suppliers' },
]

export default function Sidebar({ mobileOpen, onMobileClose }) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <nav className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="sidebar-logo">
        <CoffeeLogo />
        {!collapsed && (
          <div className="sidebar-brand">
            <h1 className="sidebar-title">CAFÉ</h1>
            <p className="sidebar-subtitle">Management Suite</p>
          </div>
        )}
      </div>

      <div className="sidebar-nav">
        {navItems.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to)
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                {item.icon}
              </span>
              {!collapsed && <span className="nav-link-text">{item.label}</span>}
            </NavLink>
          )
        })}
      </div>

      <div className="sidebar-footer">
        <NavLink to="/about" className="sidebar-link">
          <span className="material-symbols-outlined">account_circle</span>
          {!collapsed && <span className="nav-link-text">Profile</span>}
        </NavLink>
      </div>

      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed((c) => !c)}
        aria-label="Toggle sidebar"
      >
        <span className="material-symbols-outlined icon-sm">
          {collapsed ? 'chevron_right' : 'chevron_left'}
        </span>
      </button>
    </nav>
  )
}
