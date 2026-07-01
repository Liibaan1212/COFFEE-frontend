import './ConfirmDialog.css'

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, confirmLabel = 'Delete', isDanger = true }) {
  if (!isOpen) return null

  return (
    <div className="dialog-overlay" onClick={onCancel}>
      <div className="dialog-box glass-modal fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-icon">
          <span className="material-symbols-outlined" style={{ color: isDanger ? 'var(--error)' : 'var(--primary)', fontSize: 40 }}>
            {isDanger ? 'warning' : 'help'}
          </span>
        </div>
        <h3 className="dialog-title">{title || 'Are you sure?'}</h3>
        <p className="dialog-message">{message || 'This action cannot be undone.'}</p>
        <div className="dialog-actions">
          <button className="btn-outline" onClick={onCancel} id="btn-dialog-cancel">Cancel</button>
          <button
            className={isDanger ? 'btn-outline-error' : 'btn-primary'}
            onClick={onConfirm}
            id="btn-dialog-confirm"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
