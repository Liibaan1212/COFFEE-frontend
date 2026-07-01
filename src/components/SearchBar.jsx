import { useState, useEffect, useRef } from 'react'
import './SearchBar.css'

export default function SearchBar({ placeholder = 'Search...', onSearch, filterOptions, onFilterChange, filterValue }) {
  const [value, setValue] = useState('')
  const debounceRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (onSearch) onSearch(value)
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [value])

  return (
    <div className="searchbar-wrapper">
      <div className="searchbar-input-wrap">
        <span className="material-symbols-outlined searchbar-icon">search</span>
        <input
          id="searchbar-input"
          className="searchbar-input"
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        {value && (
          <button className="searchbar-clear" onClick={() => setValue('')} aria-label="Clear search">
            <span className="material-symbols-outlined icon-sm">close</span>
          </button>
        )}
      </div>
      {filterOptions && (
        <select
          className="searchbar-filter"
          value={filterValue || ''}
          onChange={(e) => onFilterChange && onFilterChange(e.target.value)}
          id="searchbar-filter"
        >
          <option value="">All</option>
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      )}
    </div>
  )
}
