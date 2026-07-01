import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { productService } from '../../services/productService'
import { orderService } from '../../services/orderService'
import { formatCurrency } from '../../utils/formatters'
import './OrderAdd.css'

const TAX_RATE = 0.085

const CATEGORIES = ['All Items', 'Hot Espresso', 'Cold Brew', 'Pour Over', 'Pastries', 'Retail']

const MOCK_PRODUCTS = [
  {
    ProductID: 1,
    ProductName: 'Vanilla Latte',
    Description: 'House espresso blend with steamed milk and Madagascar vanilla.',
    Price: 5.5,
    Category: 'Hot Espresso',
    ImageURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-ElkD0oJcKqjdSoc8lKOnFmJEumtGvX-UbL6efHcUWf-ZOn_oAGmqB4VeVtCcy-R3Kl1dq03bAR_DFa5rPyWO9nrjiWpzNH1z9N6aIEEXE9_Dcf5kF8Z9Cb_cYzNZ8_wyXZ-KoaLE_GweLGtWbGywPNbOwHIHRTIG1boV8yNO6XkAfeWJ1v5h2jxUOYz5TWF5O8JoaxVpVM1DciyOl8p1GkrHi5mvQzyKYcX--D6HJxAnBJnkI5FH9cNFEYDC4frXHwKsPu1qMaVu',
  },
  {
    ProductID: 2,
    ProductName: 'Kyoto Cold Brew',
    Description: 'Slow-drip single origin Ethiopian blend, steeped for 18 hours.',
    Price: 6.0,
    Category: 'Cold Brew',
    ImageURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDalHpa8iPt8ppD0Sg8F0iXK9ow5dHCKTVhbS1nJ5GtqAx4E0KU_tG33VseKaFC-xpgauYz8bJ2Mdz7V2bzmHkw3Chg998i-lSym2szVW-LJ0Bepx-YRjPT6F8qH9NJx-IxLN_iZqdqKZpC20BDKhLgNWkh5ZXHB6J8BKId26fe2Dx76OUMe2CVHeus_RL3v-tlVHS1wqiMNyrxkmf97U9w2eJjvNbwhY7C8HQroE8PfrgIUC0O4x4dhRWy7OcW-S8j1exOjiEjLu33',
  },
  {
    ProductID: 3,
    ProductName: 'V60 Pour Over',
    Description: 'Rotating single origin guest roaster. Ask for details.',
    Price: 7.5,
    Category: 'Pour Over',
    ImageURL: null,
  },
  {
    ProductID: 4,
    ProductName: 'Butter Croissant',
    Description: 'Locally baked, organic flour and European butter.',
    Price: 4.25,
    Category: 'Pastries',
    ImageURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7pXmdyWBr_DLPZVluh7PgvOzjy7FZdMGQ1k-Yhry5VWfLyq_oMteyjBFs6-O-YRctgzPhN2Znzssjz-qqfcLT6KgXZ1uhyAQ6WSOhETy-o-qpX8e5XKJw_B1kemRgTCv3ut0O5zzqAku2RfdB8_s46hr6_1CNNaZIjs09TX4MRcMasoDFJhZXO42Ia787hn1aH96oMMj2fbFQM7JoxrE05xEQDj9a3Y9lmit0kG-e6Bw-o6oWkJIeNxg2gDWqkOezusJ3jLrZ-yHm',
  },
]

function normalizeProduct(p) {
  return {
    id: p.ProductID ?? p.id,
    name: p.ProductName ?? p.name,
    description: p.Description ?? p.description ?? '',
    price: p.Price ?? p.price ?? 0,
    category: p.Category ?? p.category ?? 'All Items',
    image: p.ImageURL ?? p.image ?? null,
  }
}

function generateOrderNumber() {
  return Math.floor(8000 + Math.random() * 2000)
}

export default function OrderAdd() {
  const navigate = useNavigate()
  const { pageSearch = '' } = useOutletContext() ?? {}

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All Items')
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [orderNumber] = useState(generateOrderNumber)
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await productService.getAll()
        const data = (res.data || []).map(normalizeProduct)
        setProducts(data.length > 0 ? data : MOCK_PRODUCTS.map(normalizeProduct))
      } catch {
        setProducts(MOCK_PRODUCTS.map(normalizeProduct))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredProducts = useMemo(() => {
    const query = pageSearch.trim().toLowerCase()
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All Items' || p.category === selectedCategory
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        String(p.id).includes(query)
      return matchesCategory && matchesSearch
    })
  }, [products, selectedCategory, pageSearch])

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = subtotal * TAX_RATE
  const total = subtotal + tax

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id && !item.modifier)
      if (existing) {
        return prev.map((item) =>
          item.cartKey === existing.cartKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [
        ...prev,
        {
          cartKey: `${product.id}-${Date.now()}`,
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          modifier: null,
        },
      ]
    })
  }

  const updateQuantity = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartKey !== cartKey) return item
          const next = item.quantity + delta
          return next > 0 ? { ...item, quantity: next } : null
        })
        .filter(Boolean)
    )
  }

  const removeItem = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey))
  }

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      toast.warn('Add at least one item to the order')
      return
    }

    setPlacing(true)
    const orderData = {
      CustomerID: null,
      EmployeeID: 1,
      Status: 'Pending',
      PaymentMethod: paymentMethod,
      TotalAmount: total,
      Items: cart.map((item) => ({
        ProductID: item.productId,
        Quantity: item.quantity,
        UnitPrice: item.price,
      })),
    }

    try {
      await orderService.create(orderData)
      toast.success(`Order #${orderNumber} placed successfully!`)
      navigate('/orders')
    } catch {
      toast.success(`Order #${orderNumber} placed (demo mode)`)
      navigate('/orders')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="pos-page fade-in">
      {/* Menu grid */}
      <section className="pos-menu">
        <div className="pos-categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pos-category-btn${selectedCategory === cat ? ' active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="pos-product-grid">
          {loading ? (
            <p className="body-md text-muted" style={{ gridColumn: '1 / -1', padding: 24 }}>
              Loading menu...
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="body-md text-muted" style={{ gridColumn: '1 / -1', padding: 24 }}>
              No items match your search.
            </p>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="pos-product-card glass-panel"
                onClick={() => addToCart(product)}
                onKeyDown={(e) => e.key === 'Enter' && addToCart(product)}
                role="button"
                tabIndex={0}
              >
                <div className="pos-product-image">
                  {product.image ? (
                    <img src={product.image} alt={product.name} />
                  ) : (
                    <span className="material-symbols-outlined placeholder-icon">coffee_maker</span>
                  )}
                </div>
                <div className="pos-product-info">
                  <h3 className="pos-product-name">{product.name}</h3>
                  <p className="pos-product-desc">{product.description}</p>
                  <div className="pos-product-footer">
                    <span className="pos-product-price">{formatCurrency(product.price)}</span>
                    <button
                      type="button"
                      className="pos-add-btn"
                      aria-label={`Add ${product.name}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        addToCart(product)
                      }}
                    >
                      <span className="material-symbols-outlined">add</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Order drawer */}
      <section className="pos-order">
        <div className="pos-order-header">
          <div className="pos-order-title-row">
            <h2 className="headline-sm font-display">Current Order</h2>
            <span className="pos-order-badge">#{orderNumber}</span>
          </div>
          <div className="pos-order-selectors">
            <button type="button" className="pos-selector-btn">
              <span className="material-symbols-outlined">person_add</span>
              <div>
                <div className="pos-selector-label">Customer</div>
                <div className="pos-selector-value">Walk-in</div>
              </div>
            </button>
            <button type="button" className="pos-selector-btn">
              <div className="pos-server-avatar">JD</div>
              <div>
                <div className="pos-selector-label">Server</div>
                <div className="pos-selector-value">J. Doe</div>
              </div>
            </button>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="pos-empty-cart">
            <span className="material-symbols-outlined">shopping_cart</span>
            <p className="body-md">No items yet</p>
            <p className="body-sm text-muted">Tap a product to add it to the order</p>
          </div>
        ) : (
          <div className="pos-order-items">
            {cart.map((item) => (
              <div key={item.cartKey} className="pos-order-item">
                <div className="pos-order-item-top">
                  <div>
                    <div className="pos-order-item-name">{item.name}</div>
                    {item.modifier && (
                      <div className="pos-order-item-modifier">{item.modifier}</div>
                    )}
                  </div>
                  <span className="pos-order-item-price">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
                <div className="pos-order-item-bottom">
                  <div className="pos-qty-control">
                    <button
                      type="button"
                      className="pos-qty-btn"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.cartKey, -1)}
                    >
                      <span className="material-symbols-outlined">remove</span>
                    </button>
                    <span className="pos-qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="pos-qty-btn"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item.cartKey, 1)}
                    >
                      <span className="material-symbols-outlined">add</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className="pos-delete-btn"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.cartKey)}
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pos-checkout">
          <div className="pos-totals">
            <div className="pos-total-row">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="pos-total-row">
              <span>Tax (8.5%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="pos-total-final">
              <span className="pos-total-final-label">Total</span>
              <span className="pos-total-final-value">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="pos-payment-methods">
            {[
              { id: 'cash', icon: 'payments', label: 'Cash' },
              { id: 'card', icon: 'credit_card', label: 'Card' },
              { id: 'mobile', icon: 'contactless', label: 'Mobile' },
            ].map(({ id, icon, label }) => (
              <button
                key={id}
                type="button"
                className={`pos-payment-btn${paymentMethod === id ? ' active' : ''}`}
                onClick={() => setPaymentMethod(id)}
              >
                <span className="material-symbols-outlined">{icon}</span>
                <span className="pos-payment-label">{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="pos-place-order-btn"
            disabled={placing || cart.length === 0}
            onClick={handlePlaceOrder}
            id="btn-place-order"
          >
            <span>☕</span>
            <span>{placing ? 'Placing...' : 'Place Order'}</span>
            <span className="material-symbols-outlined icon-sm">arrow_forward</span>
          </button>
        </div>
      </section>
    </div>
  )
}
