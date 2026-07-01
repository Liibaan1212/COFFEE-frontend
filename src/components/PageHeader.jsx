import { useNavigate } from 'react-router-dom'
import './PageHeader.css'

export default function PageHeader({ title, subtitle, addLabel, addPath, onAdd, backPath, extra }) {
  const navigate = useNavigate()

  return (
    <div className="page-hdr">
      <div className="page-hdr-left">
        {backPath && (
          <button className="back-btn" onClick={() => navigate(backPath)} id="btn-back">
            <span className="material-symbols-outlined icon-sm">arrow_back</span>
          </button>
        )}
        <div>
          <h2 className="page-hdr-title headline-md font-display">{title}</h2>
          {subtitle && <p className="page-hdr-subtitle body-md text-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="page-hdr-right">
        {extra}
        {(addPath || onAdd) && (
          <button
            className="btn-primary"
            onClick={onAdd || (() => navigate(addPath))}
            id="btn-add-new"
          >
            <span className="material-symbols-outlined icon-sm">add</span>
            {addLabel || 'Add New'}
          </button>
        )}
      </div>
    </div>
  )
}
