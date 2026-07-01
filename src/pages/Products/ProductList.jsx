import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { productService } from '../../services/productService'
import { categoryService } from '../../services/categoryService'
import { formatCurrency } from '../../utils/formatters'
import PageHeader from '../../components/PageHeader'
import LoadingSpinner from '../../components/LoadingSpinner'
import ProductDrawer from './ProductDrawer'
import { toast } from 'react-toastify'
import './ProductList.css'

export default function ProductList() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'table'
  const [activeTab, setActiveTab] = useState('products') // 'products' or 'categories'
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [statusFilter, setStatusFilter] = useState('Status: All')
  
  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [prodRes, catRes] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
      ])
      setProducts(prodRes.data || [])
      setCategories(catRes.data || [])
    } catch (err) {
      console.error(err)
      // Fallback demo data if API is offline
      setProducts([
        { ProductID: 1, ProductName: 'Ethiopia Yirgacheffe', Price: 6.50, Description: 'Floral notes with hints of jasmine and bergamot. Light roast, fully washed.', IsAvailable: true, CategoryName: 'Pour Over', CategoryID: 2, Image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAg-ApBIE79ML9tHZuIsvo_gs6MxWB58z6hqJUb9vBybiA4cQnwloZQu_jIjtrb1K-fHt7-VrG8UrMRNEyOro0YK3StYWrNEvpLX6IAbXh-R4uJb7CvLgerpKbu0PVXiFQiL6wzziyJU4W3CW4__Aq4vL2XAoc4me2b2J-SCLXKW-RN3rmd34gRdL8erLNibRZZauxWe1i7a59c6wJMXB1GESuZW0NRyxlPIr2hD7ES5zEIK0MATFtaBUhzEukvzQMD8hFabgJzV8Xj' },
        { ProductID: 2, ProductName: 'House Blend Espresso', Price: 4.00, Description: 'Our signature dark roast. Chocolatey, full-bodied with a caramel finish.', IsAvailable: true, CategoryName: 'Espresso Bar', CategoryID: 1, Image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAE1nPKfVOuDG_aj3mcredyDag6orrfb_YOlBqO_U7lbuIwTFm758GKqbQxoh3xBVb8ebUeg2Cg8DSoeeBjd7-9JBe4EURLNYJUDcQLRTMvIgO2Sb3y4Ded7UXP1XYuif1zcYpjviPwTKejHv21igH5F4pzm23sQpaCarfkkoUmF9aIT-JM1IlWIx0cggZIClq4QI9HmcEgiUyWsVA75c-qT7BFQaKaQR80SuIatIw3yM6rJaGF2sObXd5kYEaBb8u5RYbJ9TKdZimx' },
        { ProductID: 3, ProductName: 'Butter Croissant', Price: 4.50, Description: 'Classic French style, baked fresh daily. Flaky exterior, soft buttery interior.', IsAvailable: false, CategoryName: 'Pastries', CategoryID: 3, Image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB6CnU8d0GV6P-gfVffs462E86e4sFbrKiGma2nIBztWmAcDt-TjQdKpKJG1UOB2k3khLYs6wY668eUxnazk-rLuS2mVYCtync9I1ByYO6QWBKIDWMZX-xnGmWzVHu5BZPwZkqlyG6-GVTxu9Xo-77qpO0N24dc-vf86Qp887BvkMhuqHc49nfQGl1TciYPuRCVUKjplmHBqJ8it8tywpKDDWpBk9SLyyp9nhQErLYxN7mUp-VByJg8aoq_yKMu9b6iLFE2cLs3L_X9' },
        { ProductID: 4, ProductName: 'Colombia Supremo (250g)', Price: 18.00, Description: 'Medium roast whole beans. Notes of milk chocolate and sweet orange.', IsAvailable: true, CategoryName: 'Retail Beans', CategoryID: 4, Image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB2vyxWdEmv7KexZ3FjCnValmWYlLC5V2HaubedRb4IL3AiKlY0CpzfHbCtV0vvp_89jO-2MVx1Zlbs0lp6Q2qZhl3mDlEWuHr-ITmy-UWBm11cbmeJaEcavzzJR74Mcw2UsuQQPKQw0LmsX5AOWRKhlocr6ZGKeZMryKBoqChjcHuwQnbcTBSWO6v9r_v6xEMpvLB-wVjb4FXUijIhgNthW8AAXyboykQRPIY5JYmtj8gxU4TWn1fHVKNXWoSuJMYJVgSm5y8ySiXw' }
      ])
      setCategories([
        { CategoryID: 1, CategoryName: 'Espresso Bar' },
        { CategoryID: 2, CategoryName: 'Pour Over' },
        { CategoryID: 3, CategoryName: 'Pastries' },
        { CategoryID: 4, CategoryName: 'Retail Beans' }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleToggleAvailable = async (product) => {
    try {
      const updated = { ...product, IsAvailable: !product.IsAvailable }
      // Optimistic update
      setProducts(products.map(p => p.ProductID === product.ProductID ? updated : p))
      await productService.update(product.ProductID, updated)
      toast.success(`${product.ProductName} marked as ${updated.IsAvailable ? 'Available' : 'Out of Stock'}`)
    } catch (err) {
      // Revert on error
      setProducts([...products])
      toast.error('Failed to update product availability')
    }
  }

  const openDrawer = (product = null) => {
    setEditingProduct(product)
    setIsDrawerOpen(true)
  }

  const closeDrawer = () => {
    setIsDrawerOpen(false)
    setEditingProduct(null)
  }

  const handleSaveProduct = async (productData) => {
    try {
      if (productData.ProductID) {
        await productService.update(productData.ProductID, productData)
        toast.success('Product updated successfully')
      } else {
        await productService.create(productData)
        toast.success('Product added successfully')
      }
      closeDrawer()
      loadData()
    } catch (err) {
      toast.error('Failed to save product')
    }
  }

  const filteredProducts = products.filter(p => {
    const catMatch = categoryFilter === 'All Categories' || p.CategoryName === categoryFilter || p.CategoryID === parseInt(categoryFilter)
    const statMatch = statusFilter === 'Status: All' || 
      (statusFilter === 'Available' && p.IsAvailable) || 
      (statusFilter === 'Out of Stock' && !p.IsAvailable)
    return catMatch && statMatch
  })

  if (loading) return <LoadingSpinner text="Loading catalogue..." />

  return (
    <div className="catalogue fade-in">
      {/* Header & Actions */}
      <div className="cat-header">
        <div>
          <h2 className="headline-md font-display text-primary">Catalogue</h2>
          <p className="body-md text-muted mt-1">Manage your artisanal offerings and categories.</p>
        </div>
        <div className="cat-actions">
          <button className="btn-add-product shadow-glow" onClick={() => openDrawer()}>
            <span className="material-symbols-outlined icon-sm">add</span>
            Add New Product
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="cat-tabs">
        <button 
          className={`cat-tab ${activeTab === 'products' ? 'cat-tab-active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button 
          className={`cat-tab ${activeTab === 'categories' ? 'cat-tab-active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          Categories
        </button>
      </div>

      {activeTab === 'products' ? (
        <>
          {/* View Controls */}
          <div className="cat-controls">
            <div className="cat-filters">
              <select 
                className="cat-select" 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All Categories">All Categories</option>
                {categories.map(c => (
                  <option key={c.CategoryID} value={c.CategoryName || c.CategoryID}>
                    {c.CategoryName}
                  </option>
                ))}
              </select>
              <select 
                className="cat-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>Status: All</option>
                <option>Available</option>
                <option>Out of Stock</option>
              </select>
            </div>
            <div className="cat-view-toggles bg-surface-highest">
              <button 
                className={`view-toggle ${viewMode === 'grid' ? 'view-toggle-active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <span className="material-symbols-outlined">grid_view</span>
              </button>
              <button 
                className={`view-toggle ${viewMode === 'table' ? 'view-toggle-active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                <span className="material-symbols-outlined">table_rows</span>
              </button>
            </div>
          </div>

          {/* Bento Grid */}
          {viewMode === 'grid' ? (
            <div className="cat-grid">
              {filteredProducts.map(product => (
                <div key={product.ProductID} className="glass-card prod-card group" onClick={() => openDrawer(product)}>
                  <div className="prod-img-wrap">
                    <img 
                      src={product.Image || 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'} 
                      alt={product.ProductName} 
                      className="prod-img"
                    />
                    <div className="prod-cat-badge">
                      {product.CategoryName || categories.find(c => c.CategoryID === product.CategoryID)?.CategoryName || 'Uncategorized'}
                    </div>
                  </div>
                  <div className="prod-header">
                    <h3 className="prod-title font-display">{product.ProductName}</h3>
                    <span className="prod-price font-label">{formatCurrency(product.Price)}</span>
                  </div>
                  <p className="prod-desc body-sm text-muted">{product.Description}</p>
                  <div className="prod-footer" onClick={(e) => e.stopPropagation()}>
                    <span className="prod-status">
                      <span className={`status-dot ${product.IsAvailable ? 'dot-available' : 'dot-out'}`}></span>
                      {product.IsAvailable ? 'Available' : 'Out of Stock'}
                    </span>
                    <label className="switch">
                      <input 
                        type="checkbox" 
                        checked={product.IsAvailable} 
                        onChange={() => handleToggleAvailable(product)} 
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
               <table className="w-100" style={{ width: '100%', borderCollapse: 'collapse' }}>
                 <thead>
                   <tr>
                     <th style={{ padding: '16px', textAlign: 'left', borderBottom: '1px solid var(--border-card)', color: 'var(--text-muted)' }}>Product</th>
                     <th style={{ padding: '16px', textAlign: 'left', borderBottom: '1px solid var(--border-card)', color: 'var(--text-muted)' }}>Category</th>
                     <th style={{ padding: '16px', textAlign: 'left', borderBottom: '1px solid var(--border-card)', color: 'var(--text-muted)' }}>Price</th>
                     <th style={{ padding: '16px', textAlign: 'left', borderBottom: '1px solid var(--border-card)', color: 'var(--text-muted)' }}>Status</th>
                     <th style={{ padding: '16px', textAlign: 'right', borderBottom: '1px solid var(--border-card)', color: 'var(--text-muted)' }}>Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {filteredProducts.map(product => (
                     <tr key={product.ProductID} className="list-row-hover" style={{ borderBottom: '1px solid var(--border-card)' }}>
                       <td style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                         <img src={product.Image || 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=60'} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                         <span style={{ fontWeight: 500 }}>{product.ProductName}</span>
                       </td>
                       <td style={{ padding: '16px' }}>{product.CategoryName || '—'}</td>
                       <td style={{ padding: '16px', fontFamily: 'var(--font-label)', color: 'var(--primary)' }}>{formatCurrency(product.Price)}</td>
                       <td style={{ padding: '16px' }}>
                         <span className={`badge ${product.IsAvailable ? 'badge-success' : 'badge-error'}`}>
                           {product.IsAvailable ? 'Available' : 'Out of Stock'}
                         </span>
                       </td>
                       <td style={{ padding: '16px', textAlign: 'right' }}>
                         <button className="btn-ghost" onClick={() => openDrawer(product)}>
                           <span className="material-symbols-outlined icon-sm">edit</span>
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          )}
        </>
      ) : (
        <div className="glass-card" style={{ padding: 24, textAlign: 'center', color: 'var(--on-surface-variant)' }}>
          <p>Category management interface goes here...</p>
        </div>
      )}

      {/* Drawer */}
      <ProductDrawer 
        isOpen={isDrawerOpen} 
        onClose={closeDrawer} 
        onSave={handleSaveProduct}
        product={editingProduct}
        categories={categories}
      />
    </div>
  )
}
