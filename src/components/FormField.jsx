import './FormField.css'

export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required,
  options,
  min,
  max,
  step,
  disabled,
  rows = 3,
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="form-field">
      {label && (
        <label className="field-label" htmlFor={inputId}>
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}

      {type === 'select' ? (
        <select
          id={inputId}
          className={`form-input field-select ${error ? 'field-error-input' : ''}`}
          value={value}
          onChange={onChange}
          disabled={disabled}
        >
          <option value="">{placeholder || `Select ${label}`}</option>
          {(options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          id={inputId}
          className={`form-input field-textarea ${error ? 'field-error-input' : ''}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
        />
      ) : (
        <input
          id={inputId}
          type={type}
          className={`form-input ${error ? 'field-error-input' : ''}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
        />
      )}

      {error && (
        <span className="field-error-msg">
          <span className="material-symbols-outlined icon-xs">error</span>
          {error}
        </span>
      )}
    </div>
  )
}
