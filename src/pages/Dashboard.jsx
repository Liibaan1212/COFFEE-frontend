import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderService } from '../services/orderService'
import { inventoryService } from '../services/inventoryService'
import { productService } from '../services/productService'
import { customerService } from '../services/customerService'
import { employeeService } from '../services/employeeService'
import { formatCurrency, formatTime, getInitials } from '../utils/formatters'
import './Dashboard.css'

const MOCK_ORDERS = [
  { OrderID: 1042, Customer: 'Maryan Warsame', OrderDate: new Date().toISOString(), TotalAmount: 24.50, Status: 'Pending' },
  { OrderID: 1043, Customer: 'Walk-in', OrderDate: new Date().toISOString(), TotalAmount: 8.00, Status: 'Completed' },
  { OrderID: 1044, Customer: 'Nasra Jama', OrderDate: new Date().toISOString(), TotalAmount: 45.00, Status: 'Pending' },
  { OrderID: 1045, Customer: 'Walk-in', OrderDate: new Date().toISOString(), TotalAmount: 12.50, Status: 'Pending' },
]

const MOCK_TOP_SELLING = [
  { name: 'Espresso', sold: 42, pct: 85 },
  { name: 'Iced Latte', sold: 38, pct: 75 },
  { name: 'Butter Croissant', sold: 24, pct: 45 },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [stats, setStats] = useState({ products: 0, employees: 0, customers: 0 })
  const [loading, setLoading] = useState(true)
  const [apiOnline, setApiOnline] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [ordRes, lowRes, prodRes, custRes, empRes] = await Promise.all([
          orderService.getAll(),
          inventoryService.getLowStock(),
          productService.getAll(),
          customerService.getAll(),
          employeeService.getAll(),
        ])
        setOrders((ordRes.data || []).slice(0, 5))
        setLowStock(lowRes.data || [])
        setStats({
          products: (prodRes.data || []).length,
          customers: (custRes.data || []).length,
          employees: (empRes.data || []).length,
        })
        setApiOnline(true)
      } catch {
        setOrders(MOCK_ORDERS)
        setLowStock([{ ItemName: 'Oat Milk', QuantityInStock: 2, ReorderLevel: 5, Unit: 'litre' }])
        setStats({ products: 11, employees: 5, customers: 5 })
        setApiOnline(false)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase()
    if (s === 'completed') return <span className="badge badge-success">Completed</span>
    if (s === 'pending') return <span className="badge badge-primary">Brewing</span>
    if (s === 'cancelled') return <span className="badge badge-error">Cancelled</span>
    return <span className="badge badge-muted">Queue</span>
  }

  const todayRevenue = orders.reduce((sum, o) => sum + (o.TotalAmount || 0), 0)
  const pendingCount = orders.filter((o) => (o.Status || '').toLowerCase() === 'pending').length

  return (
    <div className="dashboard fade-in">
      {!apiOnline && (
        <div className="demo-banner">
          <span className="material-symbols-outlined icon-sm">info</span>
          API offline — showing demo data. Connect your ASP.NET Core backend to see live data.
        </div>
      )}

      <div className="dash-header">
        <div>
          <h2 className="headline-md font-display">Overview</h2>
          <p className="body-md text-muted" style={{ marginTop: 4 }}>Today's atelier performance</p>
        </div>
        <div className="dash-header-actions">
          <button className="btn-primary" onClick={() => navigate('/orders/add')} id="btn-new-order">
            <span className="material-symbols-outlined icon-sm">add</span>
            New Order
          </button>
        </div>
      </div>

      <section className="kpi-grid">
        <div className="kpi-card glass-panel">
          <div className="kpi-card-glow" style={{ background: 'rgba(255,185,80,0.05)' }} />
          <div className="kpi-card-header">
            <span className="label-caps text-muted">Today's Revenue</span>
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>payments</span>
          </div>
          <div className="kpi-value">{loading ? '—' : formatCurrency(todayRevenue || 4850.50)}</div>
          <div className="kpi-trend" style={{ color: 'var(--primary)' }}>
            <span className="material-symbols-outlined icon-xs">trending_up</span>
            <span>+12.4% vs yesterday</span>
          </div>
          <div className="sparkline">
            {[25, 50, 33, 75, 66, 100].map((h, i) => (
              <div key={i} className="sparkline-bar" style={{ height: `${h}%`, background: i === 5 ? 'var(--primary)' : `rgba(255,185,80,${0.3 + i * 0.08})` }} />
            ))}
          </div>
        </div>

        <div className="kpi-card glass-panel">
          <div className="kpi-card-header">
            <span className="label-caps text-muted">Orders Today</span>
            <span className="material-symbols-outlined text-muted">receipt_long</span>
          </div>
          <div className="kpi-value">{loading ? '—' : orders.length || 142}</div>
          <div className="kpi-trend text-muted">
            <span>{loading ? '—' : `${pendingCount} pending`}</span>
          </div>
        </div>

        <div className="kpi-card glass-panel">
          <div className="kpi-card-header">
            <span className="label-caps text-muted">Customers</span>
            <span className="material-symbols-outlined text-muted">group</span>
          </div>
          <div className="kpi-value">{loading ? '—' : stats.customers || 38}</div>
          <div className="kpi-trend text-muted">
            <span>Total registered</span>
          </div>
        </div>

        <div className="kpi-card glass-panel kpi-card-alert">
          <div className="kpi-card-glow" style={{ background: 'rgba(255,180,171,0.05)' }} />
          <div className="kpi-card-header">
            <span className="label-caps" style={{ color: 'var(--error)' }}>Low Stock Alerts</span>
            <span className="material-symbols-outlined" style={{ color: 'var(--error)' }}>warning</span>
          </div>
          <div className="kpi-value">{loading ? '—' : lowStock.length || 3}</div>
          <div className="kpi-trend text-muted">
            <span>Requires immediate attention</span>
          </div>
        </div>
      </section>

      <div className="dash-main">
        <div className="dash-orders glass-panel">
          <div className="card-header">
            <h3 className="headline-sm font-display">Recent Orders</h3>
            <button className="text-link" onClick={() => navigate('/orders')} id="btn-view-all-orders">
              View All
            </button>
          </div>
          <div className="orders-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th className="col-hide-sm">Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(loading ? MOCK_ORDERS : orders).map((order) => {
                  const isWalkin = !order.Customer || order.Customer === 'Walk-in' || order.CustomerID === null
                  return (
                    <tr key={order.OrderID} className="list-row-hover" onClick={() => navigate('/orders')}>
                      <td className="order-id">#{order.OrderID}</td>
                      <td>
                        <div className="customer-cell">
                          {isWalkin ? (
                            <>
                              <span className="material-symbols-outlined icon-sm text-muted">directions_walk</span>
                              <span className="text-muted" style={{ fontStyle: 'italic' }}>Walk-in</span>
                            </>
                          ) : (
                            <>
                              <div className="avatar-circle">{getInitials(order.Customer || order.FullName)}</div>
                              <span>{order.Customer || order.FullName}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="col-hide-sm text-muted">{formatTime(order.OrderDate)}</td>
                      <td className="amount-cell">{formatCurrency(order.TotalAmount)}</td>
                      <td>{getStatusBadge(order.Status)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dash-analytics">
          <div className="glass-panel analytics-card">
            <h3 className="headline-sm font-display">Top Selling</h3>
            <div className="top-selling-list">
              {MOCK_TOP_SELLING.map((item) => (
                <div key={item.name} className="top-selling-item">
                  <div className="top-selling-header">
                    <span className="body-sm">{item.name}</span>
                    <span className="body-sm" style={{ color: 'var(--primary)', fontWeight: 500 }}>{item.sold}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel analytics-card category-mix-card">
            <div className="category-mix-info">
              <h3 className="headline-sm font-display">Category Mix</h3>
              <p className="body-sm text-muted" style={{ marginTop: 4, marginBottom: 16 }}>Revenue distribution</p>
              <ul className="category-list">
                <li className="category-item">
                  <span className="category-dot" style={{ background: 'var(--primary)', boxShadow: '0 0 4px rgba(200,134,10,0.5)' }} />
                  Hot Drinks (60%)
                </li>
                <li className="category-item">
                  <span className="category-dot" style={{ background: 'rgba(255,185,80,0.6)' }} />
                  Cold Drinks (25%)
                </li>
                <li className="category-item">
                  <span className="category-dot" style={{ background: 'rgba(255,185,80,0.3)' }} />
                  Pastries (15%)
                </li>
              </ul>
            </div>
            <div className="donut-chart">
              <svg viewBox="0 0 100 100" width="128" height="128">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#2E2419" strokeWidth="14" />
                <circle
                  cx="50" cy="50" r="38"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="14"
                  strokeDasharray="144 95"
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                <circle
                  cx="50" cy="50" r="38"
                  fill="none"
                  stroke="rgba(255,185,80,0.6)"
                  strokeWidth="14"
                  strokeDasharray="60 179"
                  strokeDashoffset="-144"
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                <circle
                  cx="50" cy="50" r="38"
                  fill="none"
                  stroke="rgba(255,185,80,0.3)"
                  strokeWidth="14"
                  strokeDasharray="36 203"
                  strokeDashoffset="-204"
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="low-stock-banner glass-panel">
          <div className="lsb-left-bar" />
          <div className="lsb-content">
            <span className="material-symbols-outlined" style={{ color: 'var(--error)' }}>inventory_2</span>
            <div>
              <h4 className="lsb-title">Low Stock Warning</h4>
              <p className="body-sm text-muted">
                {lowStock[0]?.ItemName} is running critically low.
                {lowStock.length > 1 && ` And ${lowStock.length - 1} more item(s) need attention.`}
              </p>
            </div>
          </div>
          <button className="btn-outline-error" onClick={() => navigate('/inventory')} id="btn-order-supplies">
            Order Supplies
          </button>
        </div>
      )}
    </div>
  )
}
