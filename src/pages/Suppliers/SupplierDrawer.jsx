import { useState, useEffect } from 'react'
import FormField from '../../components/FormField'
import './SupplierDrawer.css'

export default function SupplierDrawer({ isOpen, onClose, onSave, supplier }) {
  const [formData, setFormData] = useState({
    SupplierName: '',
    Category: '',
    ContactName: '',
    Phone: '',
    Email: ''
  })

  useEffect(() => {
    if (isOpen && supplier) {
      setFormData({
        SupplierID: supplier.SupplierID,
        SupplierName: supplier.SupplierName || '',
        Category: supplier.Category || 'Coffee Beans',
        ContactName: supplier.ContactName || '',
        Phone: supplier.Phone || '',
        Email: supplier.Email || ''
      })
    } else if (isOpen) {
      setFormData({
        SupplierName: '',
        Category: 'Coffee Beans',
        ContactName: '',
        Phone: '',
        Email: ''
      })
    }
  }, [isOpen, supplier])

  const handleChange = (e) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleSave = () => {
    if (!formData.SupplierName || !formData.ContactName) return // basic required check
    onSave(formData)
  }

  return (
    <>
      <div 
        className={`drawer-overlay ${isOpen ? 'open' : ''}`} 
        onClick={onClose}
      />
      <div className={`drawer glass-modal-drawer ${isOpen ? 'open' : ''}`}>
        <div className="drawer-header border-b-dark">
          <h2 className="headline-md text-on-surface">
            {supplier ? 'Edit Supplier' : 'New Supplier'}
          </h2>
          <button className="btn-ghost" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <div className="drawer-body">
          <div className="form-group gold-glow-focus">
            <FormField 
              id="SupplierName"
              label="Company Name"
              value={formData.SupplierName}
              onChange={handleChange}
              placeholder="e.g. Acme Roasters"
              required
            />
          </div>
          
          <div className="form-group gold-glow-focus">
            <FormField 
              id="Category"
              label="Category"
              type="select"
              value={formData.Category}
              onChange={handleChange}
              options={[
                { value: 'Coffee Beans', label: 'Coffee Beans' },
                { value: 'Dairy & Alternatives', label: 'Dairy & Alternatives' },
                { value: 'Syrups & Flavorings', label: 'Syrups & Flavorings' },
                { value: 'Pastries & Food', label: 'Pastries & Food' },
                { value: 'Packaging & Paper', label: 'Packaging & Paper' },
              ]}
              required
            />
          </div>
          
          <div className="sup-divider"></div>
          
          <div className="form-group gold-glow-focus">
            <FormField 
              id="ContactName"
              label="Primary Contact"
              value={formData.ContactName}
              onChange={handleChange}
              placeholder="Contact Name"
              required
            />
          </div>
          
          <div className="grid-2col gap-4">
            <div className="form-group gold-glow-focus">
              <FormField 
                id="Phone"
                label="Phone"
                type="tel"
                value={formData.Phone}
                onChange={handleChange}
                placeholder="+1..."
              />
            </div>
            <div className="form-group gold-glow-focus">
              <FormField 
                id="Email"
                label="Email"
                type="email"
                value={formData.Email}
                onChange={handleChange}
                placeholder="@"
              />
            </div>
          </div>
        </div>
        
        <div className="drawer-footer bg-darker border-t-dark">
          <button className="drawer-btn-outline" onClick={onClose}>Cancel</button>
          <button className="drawer-btn-primary" onClick={handleSave}>
            {supplier ? 'Update Supplier' : 'Save Supplier'}
          </button>
        </div>
      </div>
    </>
  )
}
