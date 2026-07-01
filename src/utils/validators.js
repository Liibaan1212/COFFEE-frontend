export const validators = {
  required: (value) => {
    if (value === null || value === undefined || String(value).trim() === '') {
      return 'This field is required'
    }
    return null
  },

  email: (value) => {
    if (!value) return null
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(value)) return 'Please enter a valid email address'
    return null
  },

  phone: (value) => {
    if (!value) return null
    const phoneRegex = /^[+]?[0-9\s\-().]{7,20}$/
    if (!phoneRegex.test(value)) return 'Please enter a valid phone number'
    return null
  },

  positiveNumber: (value) => {
    if (value === null || value === undefined || value === '') return null
    const num = parseFloat(value)
    if (isNaN(num) || num <= 0) return 'Must be a positive number'
    return null
  },

  nonNegativeNumber: (value) => {
    if (value === null || value === undefined || value === '') return null
    const num = parseFloat(value)
    if (isNaN(num) || num < 0) return 'Must be 0 or greater'
    return null
  },

  positiveInteger: (value) => {
    if (value === null || value === undefined || value === '') return null
    const num = parseInt(value)
    if (isNaN(num) || num <= 0 || !Number.isInteger(Number(value))) return 'Must be a positive whole number'
    return null
  },

  minLength: (min) => (value) => {
    if (!value) return null
    if (String(value).trim().length < min) return `Minimum ${min} characters required`
    return null
  },

  maxLength: (max) => (value) => {
    if (!value) return null
    if (String(value).trim().length > max) return `Maximum ${max} characters allowed`
    return null
  },

  date: (value) => {
    if (!value) return null
    if (isNaN(Date.parse(value))) return 'Please enter a valid date'
    return null
  },

  notFutureDate: (value) => {
    if (!value) return null
    const inputDate = new Date(value)
    const today = new Date()
    today.setHours(23, 59, 59, 999)
    if (inputDate > today) return 'Date cannot be in the future'
    return null
  },
}

export function validate(value, ...rules) {
  for (const rule of rules) {
    const error = rule(value)
    if (error) return error
  }
  return null
}

export function validateForm(fields) {
  const errors = {}
  let isValid = true
  for (const [field, { value, rules }] of Object.entries(fields)) {
    const error = validate(value, ...rules)
    if (error) {
      errors[field] = error
      isValid = false
    }
  }
  return { errors, isValid }
}
