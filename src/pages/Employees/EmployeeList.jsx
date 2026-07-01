import { useState, useEffect, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { employeeService } from '../../services/employeeService'
import { getInitials } from '../../utils/formatters'
import './EmployeeList.css'

const ROLE_FILTERS = ['All', 'Manager', 'Barista', 'Cashier']

const MOCK_EMPLOYEES = [
  {
    EmployeeID: 1,
    FirstName: 'Elena',
    LastName: 'Rostova',
    Email: 'elena.r@cafe.luxe',
    Phone: '+1 (555) 019-2834',
    Role: 'Manager',
    HireDate: '2021-03-15',
    PhotoURL:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAo8L7nFknxYLILz3Sf479xcyI65l2Czt4x8xgDGeQjHCIusSMDbl-NEV3ZUrfrU5g4bGuJrUHB6PKM9_fMC3ZJkV18_jrsO62tY5R-W0xCSaVF-nZ5irIcIs6-_jXWiqUe2PFe_LFHHH3GAth8NUdhYA7qCzeW8Xrgda-sAHeqm4pd5taR-WQWI76Zd62kG8LB_UMygUbJ43KrhnPnbjExKMklm88FGuDtLKrXa07cHj9dJQKrnW72-YVPnr1ypRJ8Iz5Br0zBKGTd',
    OrdersServed: 12400,
    showSparkline: true,
  },
  {
    EmployeeID: 2,
    FirstName: 'Julian',
    LastName: 'Vance',
    Email: 'j.vance@cafe.luxe',
    Phone: '+1 (555) 019-8821',
    Role: 'Senior Barista',
    HireDate: '2022-06-01',
    PhotoURL:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCI7p-Syd-yeLW5waWG-ggidIKwecMynAgVbCJaAGRZNpBen4r1nac26UPsjcUVLiknMB-dTAE3MWIvNwyxM2L_u5hytjKL3ezj_-8TCWZWUPpnq7YJ1jKKKbH3lQjYJLcyxCnHxsjcvDNIAgA7_KAOkqCQ7mGHKV__iU3wSFaAAMw4RQe9pWyEgy7p86bmyxQHkw28M8Wieu2HyWBL5M_-C8jcLYc9EeQGxoKlFBnWdlbQgDSQGvgt_HssoYucr41THP_cVGuXu-Yb',
    OrdersServed: 8200,
  },
  {
    EmployeeID: 3,
    FirstName: 'Maya',
    LastName: 'Lin',
    Email: 'm.lin@cafe.luxe',
    Phone: '+1 (555) 019-4432',
    Role: 'Barista',
    HireDate: '2023-01-10',
    PhotoURL:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCa3-dZi9Ba5Y1WCp0BQY29X69Jbi6XwV9lZ5A4s8y3eYMIepvXbtAbKyllAAwmp6CJ7QMQG7Is_92Mzv-xIs2B_ZQxB3t6Jj69hFnknElC3tDQbr5GZ2jbTnvtjSzuhtHlr_-5mZGvlMizi9vzYevAYmftokCN4doduRM9UFCaBY1iTLTQPfi3Lhiwhuqwkq5z0E1DlzGs2pejm_aHbVd98mRquSmw5mQBaL-XLTA1paj7F3wyjqx4MxbWHh5GLRw0XSUeEO7KsCx7',
    OrdersServed: 4100,
  },
  {
    EmployeeID: 4,
    FirstName: 'David',
    LastName: 'Chen',
    Email: 'd.chen@cafe.luxe',
    Phone: '+1 (555) 019-9910',
    Role: 'Cashier',
    HireDate: '2023-04-22',
    PhotoURL:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBn6PMhx7RjE7H5bP-lgj5iLVhY-BaG4kktuRGj29H7Dq9GbT39YME7xMCZx9a3KhBIFhfKkCOGYkBzzSkhRKSQM7wOxHslndU4WK_-Fa0L1hIDJ9SrJhHXg9KjCzb-fRPg1-DKqK43phmMtAk2nJXqH_hfn5XUh6tf4LgSGIYa18BuKqNyE3vpGZc6Bbls4pBN8ft3ANBNsMmVVAFv90-BVmO1HBS39sWbxZnm94JG7Kl9Qr09yJaORGLje1VEySyV7UxjpXd1600P',
    OrdersServed: 9800,
  },
]

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'Barista',
  startDate: '',
}

function normalizeEmployee(e) {
  const firstName = e.FirstName ?? e.firstName ?? ''
  const lastName = e.LastName ?? e.lastName ?? ''
  return {
    id: e.EmployeeID ?? e.id,
    firstName,
    lastName,
    fullName: e.FullName ?? e.fullName ?? `${firstName} ${lastName}`.trim(),
    email: e.Email ?? e.email ?? '',
    phone: e.Phone ?? e.phone ?? '—',
    role: e.Role ?? e.role ?? 'Barista',
    hireDate: e.HireDate ?? e.hireDate ?? e.StartDate ?? '',
    photo: e.PhotoURL ?? e.photo ?? null,
    ordersServed: e.OrdersServed ?? e.ordersServed ?? 0,
    showSparkline: e.showSparkline ?? false,
  }
}

function getRoleMeta(role) {
  const r = (role || '').toLowerCase()
  if (r.includes('manager')) return { ring: 'manager', badge: 'manager' }
  if (r.includes('cashier')) return { ring: 'cashier', badge: 'cashier' }
  return { ring: 'barista', badge: 'barista' }
}

function formatOrdersServed(count) {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`
  return String(count)
}

function formatSinceYear(hireDate) {
  if (!hireDate) return '—'
  const year = new Date(hireDate).getFullYear()
  return Number.isNaN(year) ? '—' : `Since ${year}`
}

function matchesRoleFilter(role, filter) {
  if (filter === 'All') return true
  const r = (role || '').toLowerCase()
  if (filter === 'Manager') return r.includes('manager')
  if (filter === 'Barista') return r.includes('barista')
  if (filter === 'Cashier') return r.includes('cashier')
  return true
}

function Sparkline() {
  return (
    <div className="employee-sparkline">
      <svg viewBox="0 0 100 30" preserveAspectRatio="none">
        <path
          d="M0,25 Q10,15 20,20 T40,10 T60,15 T80,5 T100,10"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}

function EmployeeCard({ employee, onMenuClick }) {
  const { ring, badge } = getRoleMeta(employee.role)

  return (
    <article className="employee-card glass-panel">
      {employee.role.toLowerCase().includes('manager') && (
        <div className="employee-card-accent" />
      )}
      <div className="employee-card-top">
        <div className={`employee-avatar-wrap ring-${ring}`}>
          {employee.photo ? (
            <img src={employee.photo} alt={employee.fullName} />
          ) : (
            <div className="employee-avatar-fallback">
              {getInitials(employee.fullName)}
            </div>
          )}
        </div>
        <button
          type="button"
          className="employee-menu-btn"
          aria-label={`Options for ${employee.fullName}`}
          onClick={() => onMenuClick(employee)}
        >
          <span className="material-symbols-outlined">more_vert</span>
        </button>
      </div>
      <div className="employee-info-block">
        <h3 className="employee-name">{employee.fullName}</h3>
        <div className="employee-meta">
          <span className={`employee-role-badge ${badge}`}>{employee.role}</span>
          <span className="employee-since">
            <span className="material-symbols-outlined">calendar_today</span>
            {formatSinceYear(employee.hireDate)}
          </span>
        </div>
      </div>
      <div className="employee-contact">
        <div className="employee-contact-row">
          <span className="material-symbols-outlined">mail</span>
          <span>{employee.email}</span>
        </div>
        <div className="employee-contact-row">
          <span className="material-symbols-outlined">phone</span>
          <span>{employee.phone}</span>
        </div>
      </div>
      <div className="employee-stats">
        <div>
          <div className="employee-stat-label">Orders Served</div>
          <div className="employee-stat-value">
            {formatOrdersServed(employee.ordersServed)}
          </div>
        </div>
        {employee.showSparkline && <Sparkline />}
      </div>
    </article>
  )
}

function AddEmployeeModal({ open, onClose, onSave, saving }) {
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (open) setForm(EMPTY_FORM)
  }, [open])

  if (!open) return null

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      toast.warn('Please fill in all required fields')
      return
    }
    onSave(form)
  }

  return (
    <div className="employee-modal-overlay" onClick={onClose}>
      <div className="employee-modal glass-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="employee-modal-close" onClick={onClose} aria-label="Close">
          <span className="material-symbols-outlined">close</span>
        </button>
        <h2 className="employee-modal-title">New Employee</h2>
        <form className="employee-form" onSubmit={handleSubmit}>
          <div className="employee-photo-upload">
            <button type="button" className="employee-photo-btn" aria-label="Upload photo">
              <span className="material-symbols-outlined">add_a_photo</span>
            </button>
            <div>
              <p className="employee-photo-label">Profile Photo</p>
              <p className="employee-photo-hint">JPG, PNG or GIF. Max size 2MB.</p>
            </div>
          </div>
          <div className="employee-form-grid">
            <div className="employee-form-field">
              <label htmlFor="emp-first-name">First Name</label>
              <div className="employee-form-input-wrap">
                <input
                  id="emp-first-name"
                  type="text"
                  value={form.firstName}
                  onChange={handleChange('firstName')}
                  required
                />
              </div>
            </div>
            <div className="employee-form-field">
              <label htmlFor="emp-last-name">Last Name</label>
              <div className="employee-form-input-wrap">
                <input
                  id="emp-last-name"
                  type="text"
                  value={form.lastName}
                  onChange={handleChange('lastName')}
                  required
                />
              </div>
            </div>
            <div className="employee-form-field full">
              <label htmlFor="emp-email">Email Address</label>
              <div className="employee-form-input-wrap">
                <input
                  id="emp-email"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                />
              </div>
            </div>
            <div className="employee-form-field">
              <label htmlFor="emp-role">Role</label>
              <div className="employee-form-input-wrap">
                <select id="emp-role" value={form.role} onChange={handleChange('role')}>
                  <option value="Barista">Barista</option>
                  <option value="Senior Barista">Senior Barista</option>
                  <option value="Manager">Manager</option>
                  <option value="Cashier">Cashier</option>
                </select>
                <span className="material-symbols-outlined select-arrow">expand_more</span>
              </div>
            </div>
            <div className="employee-form-field">
              <label htmlFor="emp-start">Start Date</label>
              <div className="employee-form-input-wrap">
                <input
                  id="emp-start"
                  type="date"
                  value={form.startDate}
                  onChange={handleChange('startDate')}
                />
              </div>
            </div>
          </div>
          <div className="employee-form-actions">
            <button type="button" className="employee-form-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="employee-form-save" disabled={saving}>
              {saving ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function EmployeeList() {
  const { pageSearch = '' } = useOutletContext() ?? {}
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState('All')
  const [showRoleMenu, setShowRoleMenu] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await employeeService.getAll()
        const data = (res.data || []).map(normalizeEmployee)
        setEmployees(data.length > 0 ? data : MOCK_EMPLOYEES.map(normalizeEmployee))
      } catch {
        setEmployees(MOCK_EMPLOYEES.map(normalizeEmployee))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredEmployees = useMemo(() => {
    const query = pageSearch.trim().toLowerCase()
    return employees.filter((emp) => {
      const matchesRole = matchesRoleFilter(emp.role, roleFilter)
      const matchesSearch =
        !query ||
        emp.fullName.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query) ||
        emp.role.toLowerCase().includes(query) ||
        emp.phone.toLowerCase().includes(query)
      return matchesRole && matchesSearch
    })
  }, [employees, roleFilter, pageSearch])

  const handleSaveEmployee = async (form) => {
    setSaving(true)
    const payload = {
      FirstName: form.firstName.trim(),
      LastName: form.lastName.trim(),
      Email: form.email.trim(),
      Role: form.role,
      HireDate: form.startDate || new Date().toISOString().split('T')[0],
    }

    try {
      const res = await employeeService.create(payload)
      const created = normalizeEmployee(res.data ?? { ...payload, EmployeeID: Date.now() })
      setEmployees((prev) => [created, ...prev])
      toast.success(`${created.fullName} added to the team`)
    } catch {
      const created = normalizeEmployee({
        ...payload,
        EmployeeID: Date.now(),
        OrdersServed: 0,
      })
      setEmployees((prev) => [created, ...prev])
      toast.success(`${created.fullName} added (demo mode)`)
    } finally {
      setSaving(false)
      setModalOpen(false)
    }
  }

  const handleMenuClick = (employee) => {
    toast.info(`Options for ${employee.fullName}`)
  }

  return (
    <div className="employees-page fade-in">
      <div className="employees-header">
        <div>
          <h1 className="employees-title">Employees</h1>
          <p className="employees-subtitle">
            Manage staff roles, schedules, and performance metrics.
          </p>
        </div>
        <div className="employees-header-actions">
          <div className="employees-filter-wrap">
            <button
              type="button"
              className={`employees-filter-btn${roleFilter !== 'All' ? ' active' : ''}`}
              onClick={() => setShowRoleMenu((v) => !v)}
            >
              <span className="material-symbols-outlined icon-sm">filter_list</span>
              Filter{roleFilter !== 'All' ? `: ${roleFilter}` : ''}
            </button>
            {showRoleMenu && (
              <div className="employees-role-filter">
                {ROLE_FILTERS.map((role) => (
                  <button
                    key={role}
                    type="button"
                    className={roleFilter === role ? 'active' : ''}
                    onClick={() => {
                      setRoleFilter(role)
                      setShowRoleMenu(false)
                    }}
                  >
                    {role}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="employees-add-btn"
            onClick={() => setModalOpen(true)}
            id="btn-add-employee"
          >
            <span className="material-symbols-outlined icon-sm">add</span>
            Add Employee
          </button>
        </div>
      </div>

      <div className="employees-grid">
        {loading ? (
          <div className="employees-loading">Loading team roster...</div>
        ) : filteredEmployees.length === 0 ? (
          <div className="employees-empty">
            <span className="material-symbols-outlined" style={{ fontSize: 48, opacity: 0.3 }}>
              badge
            </span>
            <p className="body-md" style={{ marginTop: 12 }}>No employees found</p>
            <p className="body-sm text-muted">Try adjusting your search or filters.</p>
          </div>
        ) : (
          filteredEmployees.map((employee) => (
            <EmployeeCard
              key={employee.id}
              employee={employee}
              onMenuClick={handleMenuClick}
            />
          ))
        )}
      </div>

      <button
        type="button"
        className="employees-fab"
        onClick={() => setModalOpen(true)}
        aria-label="Add employee"
      >
        <span className="material-symbols-outlined">add</span>
      </button>

      <AddEmployeeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveEmployee}
        saving={saving}
      />
    </div>
  )
}
