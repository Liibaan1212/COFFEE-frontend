import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Topbar.css'

export default function Topbar({ onMenuClick, onSearch, isPos = false, isOrdersList = false, isEmployeesList = false, searchValue: controlledSearch }) {
  const [internalSearch, setInternalSearch] = useState('')
  const navigate = useNavigate()
  const isControlled = controlledSearch !== undefined
  const searchValue = isControlled ? controlledSearch : internalSearch

  const handleSearch = (e) => {
    const value = e.target.value
    if (isControlled && onSearch) {
      onSearch(value)
    } else {
      setInternalSearch(value)
      if (onSearch) onSearch(value)
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-search">
        <button 
          className="topbar-menu-btn" 
          onClick={onMenuClick}
          aria-label="Menu"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="search-wrapper">
          <span className="material-symbols-outlined search-icon">search</span>
          <input
            id="topbar-search"
            className="search-input"
            type="text"
            placeholder={
              isPos
                ? 'Search menu items or SKU...'
                : isOrdersList
                  ? 'Search orders, customers, or items...'
                  : isEmployeesList
                    ? 'Search employees...'
                    : 'Search orders, customers...'
            }
            value={searchValue}
            onChange={handleSearch}
          />
        </div>
      </div>

      <div className="topbar-actions">
        <button className="btn-ghost topbar-icon-btn" aria-label="Notifications" id="btn-notifications">
          <span className="material-symbols-outlined">notifications</span>
          <span className="notif-dot" aria-hidden="true" />
        </button>

        <button className="btn-ghost topbar-icon-btn" aria-label="Quick actions" id="btn-quick-actions">
          <span className="material-symbols-outlined">local_cafe</span>
        </button>

        <div className="divider" />

        <button className="topbar-profile" onClick={() => navigate('/about')} id="btn-profile">
          <div className="profile-avatar">
            <span className="material-symbols-outlined">account_circle</span>
          </div>
          <span className="profile-role">Head Roaster</span>
        </button>
      </div>
    </header>
  )
}
