import { useState, useEffect } from 'react'
import FormField from '../../components/FormField'
import './ProductDrawer.css'

export default function ProductDrawer({ isOpen, onClose, onSave, product, categories }) {
  const [formData, setFormData] = useState({
    ProductName: '',
    Price: '',
    CategoryID: '',
    Description: '',
    IsAvailable: true,
  })

  useEffect(() => {
    if (isOpen && product) {
      setFormData({
        ProductID: product.ProductID,
        ProductName: product.ProductName || '',
        Price: product.Price || '',
        CategoryID: product.CategoryID || '',
        Description: product.Description || '',
        IsAvailable: product.IsAvailable ?? true,
      })
    } else if (isOpen) {
      setFormData({
        ProductName: '',
        Price: '',
        CategoryID: categories.length > 0 ? categories[0].CategoryID : '',
        Description: '',
        IsAvailable: true,
      })
    }
  }, [isOpen, product, categories])

  const handleChange = (e) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleSave = () => {
    if (!formData.ProductName || !formData.Price || !formData.CategoryID) {
      return // basic validation
    }
    
    // Ensure numbers are properly typed
    const payload = {
      ...formData,
      Price: parseFloat(formData.Price),
      CategoryID: parseInt(formData.CategoryID, 10)
    }
    
    onSave(payload)
  }

  return (
    <>
      <div 
        className={`drawer-overlay ${isOpen ? 'open' : ''}`} 
        onClick={onClose}
      />
      <div className={`drawer glass-modal ${isOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <h2 className="headline-md font-display text-primary">
            {product ? 'Edit Product' : 'New Product'}
          </h2>
          <button className="btn-ghost" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <div className="drawer-body">
          <div className="form-group gold-glow">
            <FormField 
              id="ProductName"
              label="Product Name"
              value={formData.ProductName}
              onChange={handleChange}
              placeholder="e.g. Kyoto Cold Brew"
              required
            />
          </div>
          
          <div className="grid-2col" style={{ gap: 16 }}>
            <div className="form-group gold-glow">
              <FormField 
                id="Price"
                label="Price ($)"
                type="number"
                step="0.01"
                min="0"
                value={formData.Price}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </div>
            <div className="form-group gold-glow">
              <FormField 
                id="CategoryID"
                label="Category"
                type="select"
                value={formData.CategoryID}
                onChange={handleChange}
                options={categories.map(c => ({ value: c.CategoryID, label: c.CategoryName }))}
                required
              />
            </div>
          </div>
          
          <div className="form-group gold-glow">
            <FormField 
              id="Description"
              label="Description"
              type="textarea"
              value={formData.Description}
              onChange={handleChange}
              placeholder="Tasting notes, origins, preparation method..."
              rows={4}
            />
          </div>
          
          <div className="form-group">
            <label className="field-label" style={{ marginBottom: 6, display: 'block' }}>Product Image</label>
            <div className="image-upload-zone group">
              <span className="material-symbols-outlined text-[32px] text-muted group-hover:text-primary" style={{ fontSize: 32, marginBottom: 8, transition: 'color 0.2s' }}>
                add_photo_alternate
              </span>
              <p className="body-sm text-muted">Drag and drop an image, or click to browse</p>
            </div>
          </div>
        </div>
        
        <div className="drawer-footer">
          <button className="drawer-btn-outline" onClick={onClose}>Cancel</button>
          <button className="drawer-btn-primary" onClick={handleSave}>
            {product ? 'Update Product' : 'Save Product'}
          </button>
        </div>
      </div>
    </>
  )
}
