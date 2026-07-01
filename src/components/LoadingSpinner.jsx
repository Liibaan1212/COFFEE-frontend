import './LoadingSpinner.css'

export default function LoadingSpinner({ size = 'md', text }) {
  return (
    <div className="spinner-wrapper">
      <div className={`spinner spinner-${size}`}>
        <svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25" cy="25" r="20" fill="none" strokeWidth="3" stroke="var(--border-card)" />
          <circle
            cx="25"
            cy="25"
            r="20"
            fill="none"
            strokeWidth="3"
            stroke="var(--primary)"
            strokeLinecap="round"
            strokeDasharray="80 45"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 25 25"
              to="360 25 25"
              dur="1s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>
      </div>
      {text && <p className="spinner-text">{text}</p>}
    </div>
  )
}
