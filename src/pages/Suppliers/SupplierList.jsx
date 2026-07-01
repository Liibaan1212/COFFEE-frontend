import { useState, useEffect } from 'react'
import { supplierService } from '../../services/supplierService'
import LoadingSpinner from '../../components/LoadingSpinner'
import SupplierDrawer from './SupplierDrawer'
import { toast } from 'react-toastify'
import './SupplierList.css'

const MOCK_SUPPLIERS = [
  { SupplierID: 1, SupplierName: 'Onyx Coffee Lab', ContactName: 'Sarah Jenkins', Phone: '+1 (555) 123-4567', Email: 'orders@onyxcoffee.com', Category: 'Premium Roasted Beans', Items: 12 },
  { SupplierID: 2, SupplierName: 'Oatly Group AB', ContactName: 'Marcus Lindberg', Phone: '+46 8 123 45 67', Email: 'distro@oatly.com', Category: 'Dairy Alternatives', Items: 4 },
  { SupplierID: 3, SupplierName: 'Monin Syrups', ContactName: 'Jean-Paul Dubois', Phone: '+1 (727) 461-3033', Email: 'b2b@monin.com', Category: 'Flavorings & Syrups', Items: 18 },
]

export default function SupplierList() {
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)

  useEffect(() => {
    loadSuppliers()
  }, [])

  const loadSuppliers = async () => {
    setLoading(true)
    try {
      const res = await supplierService.getAll()
      setSuppliers(res.data || [])
    } catch (err) {
      console.error(err)
      setSuppliers(MOCK_SUPPLIERS)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  const openDrawer = (supplier = null) => {
    setEditingSupplier(supplier)
    setIsDrawerOpen(true)
  }

  const closeDrawer = () => {
    setIsDrawerOpen(false)
    setEditingSupplier(null)
  }

  const handleSaveSupplier = async (supplierData) => {
    try {
      if (supplierData.SupplierID) {
        await supplierService.update(supplierData.SupplierID, supplierData)
        toast.success('Supplier updated successfully')
      } else {
        await supplierService.create(supplierData)
        toast.success('Supplier added successfully')
      }
      closeDrawer()
      loadSuppliers()
    } catch (err) {
      toast.error('Failed to save supplier')
    }
  }

  const filteredSuppliers = suppliers.filter(s => 
    s.SupplierName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.ContactName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.Email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getSupplierIcon = (category) => {
    const cat = (category || '').toLowerCase()
    if (cat.includes('bean') || cat.includes('coffee') || cat.includes('roast')) return 'local_cafe'
    if (cat.includes('dairy') || cat.includes('milk') || cat.includes('alternative')) return 'water_drop'
    if (cat.includes('syrup') || cat.includes('flavor')) return 'liquor'
    if (cat.includes('pastry') || cat.includes('food')) return 'bakery_dining'
    return 'inventory_2'
  }

  if (loading) return <LoadingSpinner text="Loading suppliers..." />

  return (
    <div className="suppliers-page fade-in">
      {/* Mobile Topbar alternative if viewed standalone */}
      <div className="md-hidden mb-6 flex justify-between items-center">
        <h2 className="headline-sm text-on-surface">Suppliers</h2>
      </div>

      <div className="sup-header-area">
        <div>
          <p className="body-md text-muted">Manage your roasting partners and ingredient distributors.</p>
        </div>
        <button className="sup-btn-add shadow-glow" onClick={() => openDrawer()}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>add</span>
          Add Supplier
        </button>
      </div>

      {/* Grid */}
      <div className="sup-grid">
        {filteredSuppliers.length === 0 ? (
          <div className="glass-card" style={{ gridColumn: '1 / -1', padding: 48, textAlign: 'center' }}>
             <span className="material-symbols-outlined icon-lg text-muted">inventory_2</span>
             <p className="mt-4 text-muted">No suppliers found.</p>
          </div>
        ) : (
          filteredSuppliers.map(sup => (
            <div key={sup.SupplierID} className="glass-card sup-card hover-glow group" onClick={() => openDrawer(sup)}>
              <div className="sup-card-header">
                <div>
                  <h3 className="headline-sm text-on-surface group-hover-primary transition-colors">{sup.SupplierName}</h3>
                  <p className="body-sm text-muted">{sup.Category || 'General Supplier'}</p>
                </div>
                <span className="material-symbols-outlined text-primary-dim text-[28px]">{getSupplierIcon(sup.Category)}</span>
              </div>
              
              <div className="sup-divider"></div>
              
              <div className="sup-contact-info">
                <div className="sup-info-row">
                  <span className="material-symbols-outlined text-lg">person</span>
                  <span>{sup.ContactName || 'N/A'}</span>
                </div>
                <div className="sup-info-row">
                  <span className="material-symbols-outlined text-lg">call</span>
                  <span>{sup.Phone || 'N/A'}</span>
                </div>
                <div className="sup-info-row">
                  <span className="material-symbols-outlined text-lg">mail</span>
                  <span>{sup.Email || 'N/A'}</span>
                </div>
              </div>
              
              <div className="sup-card-footer mt-auto pt-6">
                <div className="sup-items-count">
                  <span className="headline-sm text-on-surface">{sup.Items || 0}</span>
                  <span className="label-caps text-muted">Items</span>
                </div>
                <div className="sup-actions">
                  <button className="sup-action-btn" onClick={(e) => { e.stopPropagation(); window.location.href = `tel:${sup.Phone}`; }}>
                    <span className="material-symbols-outlined text-sm">call</span>
                  </button>
                  <button className="sup-action-btn" onClick={(e) => { e.stopPropagation(); window.location.href = `mailto:${sup.Email}`; }}>
                    <span className="material-symbols-outlined text-sm">mail</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <SupplierDrawer 
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        onSave={handleSaveSupplier}
        supplier={editingSupplier}
      />
    </div>
  )
}
