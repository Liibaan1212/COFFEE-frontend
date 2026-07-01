import { useState } from 'react'
import LoadingSpinner from './LoadingSpinner'
import './DataTable.css'

export default function DataTable({ columns, data, loading, onEdit, onDelete, emptyMessage = 'No records found.' }) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const pageSize = 10

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  const sorted = [...(data || [])].sort((a, b) => {
    if (!sortKey) return 0
    const av = a[sortKey]
    const bv = b[sortKey]
    if (av === bv) return 0
    const cmp = av < bv ? -1 : 1
    return sortDir === 'asc' ? cmp : -cmp
  })

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize)

  if (loading) return <LoadingSpinner text="Loading records..." />

  return (
    <div className="datatable-wrapper fade-in">
      <div className="datatable-scroll">
        <table className="datatable">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={col.sortable !== false ? 'sortable-th' : ''}
                >
                  <span>{col.label}</span>
                  {col.sortable !== false && sortKey === col.key && (
                    <span className="material-symbols-outlined icon-xs sort-icon">
                      {sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                    </span>
                  )}
                </th>
              ))}
              {(onEdit || onDelete) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="empty-cell">
                  <div className="empty-state">
                    <span className="material-symbols-outlined icon-lg" style={{ color: 'var(--outline)' }}>inbox</span>
                    <p>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginated.map((row, rowIdx) => (
                <tr key={row.id || rowIdx} className="list-row-hover">
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td>
                      <div className="action-cell">
                        {onEdit && (
                          <button
                            className="action-btn action-edit"
                            onClick={() => onEdit(row)}
                            aria-label="Edit"
                            id={`btn-edit-${row.id || rowIdx}`}
                          >
                            <span className="material-symbols-outlined icon-sm">edit</span>
                          </button>
                        )}
                        {onDelete && (
                          <button
                            className="action-btn action-delete"
                            onClick={() => onDelete(row)}
                            aria-label="Delete"
                            id={`btn-delete-${row.id || rowIdx}`}
                          >
                            <span className="material-symbols-outlined icon-sm">delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            id="btn-page-prev"
          >
            <span className="material-symbols-outlined icon-sm">chevron_left</span>
          </button>
          <span className="page-info">
            Page {page} of {totalPages}
          </span>
          <button
            className="page-btn"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            id="btn-page-next"
          >
            <span className="material-symbols-outlined icon-sm">chevron_right</span>
          </button>
        </div>
      )}
    </div>
  )
}
