import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { orderService } from '../../services/orderService'
import { orderItemService } from '../../services/orderItemService'
import { formatCurrency, formatOrderDateTime } from '../../utils/formatters'
import './OrderList.css'

const PAGE_SIZE = 10
const STATUS_TABS = ['All', 'Completed', 'Pending', 'Cancelled']

const MOCK_ORDERS = [
  {
    OrderID: 92,
    OrderNumber: 'ORD-092',
    Customer: 'Walk-in',
    CustomerAvatar: null,
    ServedBy: 'Sarah J.',
    OrderDate: new Date(new Date().setHours(8, 42, 0, 0)).toISOString(),
    ItemCount: 3,
    TotalAmount: 18.5,
    Status: 'Completed',
    PaymentMethod: 'Card',
    Items: [
      { name: 'Ethiopian Yirgacheffe Pour Over', quantity: 1, price: 6.5 },
      { name: 'Almond Croissant', quantity: 1, price: 4.5 },
      { name: 'Cortado', quantity: 1, price: 7.5, modifier: 'Oat Milk' },
    ],
  },
  {
    OrderID: 91,
    OrderNumber: 'ORD-091',
    Customer: 'Michael T.',
    CustomerAvatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCqrs-F7Y6vVDgMSDenx3xA4JvdWopqrxxkm0cEj5yYAznbLCXiW9KgXJzrHr1nYzJa0eLngj9tlGLDQjqc_8SKkL40s43f8B_Mf4FnQ7ZDmJg15xGXUANuM-nmddUG3U53qMDVjifaKGyfQmUXMEbtNihxV472nR6yOu2cf3TaOZqiGnyIcc-ao4ogra5F_mNKfephnfU0sJWv_LFbNC-QnSxufKBbLJOHOvQmW1J_kdPyb6rCRVu5WHexupCblPCvC2_-7MlBfV_1',
    ServedBy: 'David K.',
    OrderDate: new Date(new Date().setHours(8, 35, 0, 0)).toISOString(),
    ItemCount: 1,
    TotalAmount: 5.0,
    Status: 'Pending',
    PaymentMethod: 'App Wallet',
    Items: [{ name: 'Espresso', quantity: 1, price: 5.0 }],
  },
  {
    OrderID: 90,
    OrderNumber: 'ORD-090',
    Customer: 'Walk-in',
    CustomerAvatar: null,
    ServedBy: 'Sarah J.',
    OrderDate: new Date(new Date().setHours(8, 15, 0, 0)).toISOString(),
    ItemCount: 2,
    TotalAmount: 12.0,
    Status: 'Completed',
    PaymentMethod: 'Cash',
    Items: [
      { name: 'Cappuccino', quantity: 1, price: 5.5 },
      { name: 'Muffin', quantity: 1, price: 6.5 },
    ],
  },
  {
    OrderID: 89,
    OrderNumber: 'ORD-089',
    Customer: 'Emma L.',
    CustomerAvatar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCiRUIKZIUGFc_MAE6CJXQgIDZVrHsEFn6K9s02S8bH8hc29kPPeKYDrY8Jm2pk_OlgtVRen8MUZyKmNx17GNs-W5McEW5TN3w1tTkCzJVefVjtXVpz-cRsvVQDMrF6--MdZiBoSO242EMiIyC_MmC4sE2-0P9zel9jkygcIlc5B0BMXHqQ_I4I8II0hm0JCELizhGnHgokKRH0Umnu62NZjX1FCBxeu4-8BiAka-Vy9vJQWfxAZlLX8tw6ES94lMHcWdpEeo_uQ3mI',
    ServedBy: 'David K.',
    OrderDate: new Date(new Date().setHours(7, 50, 0, 0)).toISOString(),
    ItemCount: 4,
    TotalAmount: 24.5,
    Status: 'Cancelled',
    PaymentMethod: '-',
    Items: [
      { name: 'Vanilla Latte', quantity: 2, price: 5.5 },
      { name: 'Butter Croissant', quantity: 2, price: 4.25 },
    ],
  },
]

function generateMockOrders() {
  const base = MOCK_ORDERS.map(normalizeOrder)
  const customers = ['Walk-in', 'Michael T.', 'Emma L.', 'James R.', 'Sophia K.']
  const servers = ['Sarah J.', 'David K.', 'J. Doe']
  const statuses = ['Completed', 'Pending', 'Completed', 'Completed', 'Cancelled']
  const payments = ['Card', 'Cash', 'App Wallet', 'Card', 'Cash']

  for (let i = 88; i >= 51; i--) {
    const hour = 7 + Math.floor((88 - i) / 3)
    const minute = ((88 - i) * 7) % 60
    const d = new Date()
    d.setHours(hour, minute, 0, 0)
    base.push(
      normalizeOrder({
        OrderID: i,
        OrderNumber: `ORD-${String(i).padStart(3, '0')}`,
        Customer: customers[i % customers.length],
        ServedBy: servers[i % servers.length],
        OrderDate: d.toISOString(),
        ItemCount: (i % 4) + 1,
        TotalAmount: 5 + (i % 20) * 1.25,
        Status: statuses[i % statuses.length],
        PaymentMethod: payments[i % payments.length],
        Items: [{ name: 'House Blend Coffee', quantity: 1, price: 4.5 }],
      })
    )
  }
  return base.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
}

function normalizeOrder(o) {
  const id = o.OrderID ?? o.id
  return {
    id,
    orderNumber: o.OrderNumber ?? `ORD-${String(id).padStart(3, '0')}`,
    customer: o.Customer ?? o.customerName ?? 'Walk-in',
    customerAvatar: o.CustomerAvatar ?? o.customerAvatar ?? null,
    servedBy: o.ServedBy ?? o.EmployeeName ?? o.servedBy ?? '—',
    orderDate: o.OrderDate ?? o.orderDate,
    itemCount: o.ItemCount ?? o.itemCount ?? o.Items?.length ?? 0,
    totalAmount: o.TotalAmount ?? o.totalAmount ?? 0,
    status: o.Status ?? o.status ?? 'Pending',
    paymentMethod: o.PaymentMethod ?? o.paymentMethod ?? '—',
    items: (o.Items ?? o.items ?? []).map((item) => ({
      name: item.ProductName ?? item.name ?? 'Item',
      quantity: item.Quantity ?? item.quantity ?? 1,
      price: item.UnitPrice ?? item.price ?? 0,
      modifier: item.Modifier ?? item.modifier ?? null,
    })),
  }
}

function normalizeItems(data) {
  return (data || []).map((item) => ({
    name: item.ProductName ?? item.name ?? 'Item',
    quantity: item.Quantity ?? item.quantity ?? 1,
    price: item.UnitPrice ?? item.price ?? 0,
    modifier: item.Modifier ?? item.modifier ?? null,
  }))
}

function isWalkIn(customer) {
  return !customer || customer === 'Walk-in'
}

function getStatusClass(status) {
  const s = (status || '').toLowerCase()
  if (s === 'completed') return 'completed'
  if (s === 'cancelled') return 'cancelled'
  return 'pending'
}

function isWithinDateRange(dateStr, range) {
  if (!dateStr || range === 'all') return true
  const date = new Date(dateStr)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  if (range === 'today') {
    return date >= startOfToday
  }
  if (range === 'yesterday') {
    const startOfYesterday = new Date(startOfToday)
    startOfYesterday.setDate(startOfYesterday.getDate() - 1)
    return date >= startOfYesterday && date < startOfToday
  }
  if (range === 'week') {
    const startOfWeek = new Date(startOfToday)
    startOfWeek.setDate(startOfWeek.getDate() - 7)
    return date >= startOfWeek
  }
  return true
}

function StatusBadge({ status }) {
  const cls = getStatusClass(status)
  return <span className={`orders-status-badge ${cls}`}>{status}</span>
}

function CustomerCell({ order }) {
  if (isWalkIn(order.customer)) {
    return (
      <div className="orders-customer">
        <span className="material-symbols-outlined icon-sm text-muted">directions_walk</span>
        <span className="orders-customer-name">Walk-in</span>
      </div>
    )
  }
  return (
    <div className="orders-customer">
      {order.customerAvatar ? (
        <img
          src={order.customerAvatar}
          alt={order.customer}
          className={`orders-customer-avatar${order.status?.toLowerCase() === 'cancelled' ? ' grayscale' : ''}`}
        />
      ) : (
        <div className="avatar-circle">{order.customer.charAt(0)}</div>
      )}
      <span className="orders-customer-name">{order.customer}</span>
    </div>
  )
}

function OrderItemsDetail({ items }) {
  if (!items?.length) {
    return <p className="body-sm text-muted">No line items available.</p>
  }
  return (
    <div className="orders-items-card">
      <div className="orders-items-head">
        <div>Item</div>
        <div className="col-center">Qty</div>
        <div className="col-right">Price</div>
        <div className="col-right">Subtotal</div>
      </div>
      {items.map((item, i) => (
        <div key={i} className="orders-item-row">
          <div className="orders-item-name">
            {item.name}
            {item.modifier && <span className="orders-item-modifier">{item.modifier}</span>}
          </div>
          <div className="orders-item-qty">{item.quantity}</div>
          <div className="orders-item-price">{formatCurrency(item.price)}</div>
          <div className="orders-item-subtotal">
            {formatCurrency(item.price * item.quantity)}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function OrderList() {
  const navigate = useNavigate()
  const { pageSearch = '' } = useOutletContext() ?? {}

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All')
  const [dateRange, setDateRange] = useState('today')
  const [expandedId, setExpandedId] = useState(null)
  const [itemCache, setItemCache] = useState({})
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await orderService.getAll()
        const data = (res.data || []).map(normalizeOrder)
        setOrders(data.length > 0 ? data : generateMockOrders())
      } catch {
        setOrders(generateMockOrders())
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [statusFilter, dateRange, pageSearch])

  const filteredOrders = useMemo(() => {
    const query = pageSearch.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (order.status || '').toLowerCase() === statusFilter.toLowerCase()
      const matchesDate = isWithinDateRange(order.orderDate, dateRange)
      const matchesSearch =
        !query ||
        order.orderNumber.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.servedBy.toLowerCase().includes(query) ||
        (order.paymentMethod || '').toLowerCase().includes(query) ||
        order.items.some((item) => item.name.toLowerCase().includes(query))
      return matchesStatus && matchesDate && matchesSearch
    })
  }, [orders, statusFilter, dateRange, pageSearch])

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const toggleExpand = async (order) => {
    if (expandedId === order.id) {
      setExpandedId(null)
      return
    }
    setExpandedId(order.id)

    if (order.items.length > 0 || itemCache[order.id]) return

    try {
      const res = await orderItemService.getByOrder(order.id)
      const items = normalizeItems(res.data)
      if (items.length > 0) {
        setItemCache((prev) => ({ ...prev, [order.id]: items }))
      }
    } catch {
      /* use empty or existing items */
    }
  }

  const getOrderItems = (order) => itemCache[order.id] ?? order.items

  const handlePrint = (e, order) => {
    e.stopPropagation()
    toast.info(`Printing receipt for #${order.orderNumber}`)
  }

  const renderRowActions = (order, isExpanded) => (
    <div className="orders-row-actions">
      {order.status?.toLowerCase() !== 'cancelled' && (
        <button
          type="button"
          className="orders-action-btn"
          title="Print Receipt"
          onClick={(e) => handlePrint(e, order)}
        >
          <span className="material-symbols-outlined">receipt_long</span>
        </button>
      )}
      <button
        type="button"
        className={`orders-action-btn${isExpanded ? ' active' : ''}`}
        title={isExpanded ? 'Collapse' : 'View Details'}
        onClick={(e) => {
          e.stopPropagation()
          toggleExpand(order)
        }}
      >
        <span className="material-symbols-outlined">
          {isExpanded ? 'expand_less' : 'visibility'}
        </span>
      </button>
    </div>
  )

  const startEntry = filteredOrders.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1
  const endEntry = Math.min(safePage * PAGE_SIZE, filteredOrders.length)

  return (
    <div className="orders-page fade-in">
      <div className="orders-page-header">
        <div>
          <h2 className="orders-page-title">Orders</h2>
          <p className="orders-page-subtitle">Manage and track daily transactions.</p>
        </div>
        <button
          type="button"
          className="orders-new-btn"
          onClick={() => navigate('/orders/add')}
          id="btn-new-order"
        >
          <span className="material-symbols-outlined icon-sm">add</span>
          New Order
        </button>
      </div>

      <div className="orders-filter-bar glass-panel">
        <div className="orders-status-tabs">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`orders-status-tab${statusFilter === tab ? ' active' : ''}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="orders-filter-right">
          <div className="orders-date-select-wrap">
            <span className="material-symbols-outlined select-icon-left">calendar_today</span>
            <select
              className="orders-date-select"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              aria-label="Date range"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="week">This Week</option>
              <option value="all">Custom Range</option>
            </select>
            <span className="material-symbols-outlined select-icon-right">expand_more</span>
          </div>
          <button type="button" className="orders-filter-btn" aria-label="More filters">
            <span className="material-symbols-outlined">filter_list</span>
          </button>
        </div>
      </div>

      <div className="orders-table-panel glass-panel">
        {loading ? (
          <div className="orders-loading">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-empty">
            <span className="material-symbols-outlined" style={{ fontSize: 48, opacity: 0.3 }}>
              receipt_long
            </span>
            <p className="body-md" style={{ marginTop: 12 }}>No orders found</p>
            <p className="body-sm text-muted">Try adjusting your filters or create a new order.</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="orders-table-scroll">
              <div className="orders-table-head">
                <div>Order ID</div>
                <div>Customer</div>
                <div>Served By</div>
                <div>Date / Time</div>
                <div className="col-right">Items</div>
                <div className="col-right">Total</div>
                <div>Status</div>
                <div>Payment</div>
                <div className="col-right">Actions</div>
              </div>
              <div className="orders-table-body">
                {paginatedOrders.map((order) => {
                  const isExpanded = expandedId === order.id
                  const isCancelled = order.status?.toLowerCase() === 'cancelled'
                  return (
                    <div
                      key={order.id}
                      className={`orders-row-wrap${isExpanded ? ' expanded' : ''}${isCancelled ? ' cancelled' : ''}`}
                    >
                      <div className="orders-row" onClick={() => toggleExpand(order)}>
                        <div
                          className={`orders-col-id${isCancelled ? ' strikethrough' : ''}`}
                        >
                          #{order.orderNumber}
                        </div>
                        <CustomerCell order={order} />
                        <div className="orders-col-text">{order.servedBy}</div>
                        <div className="orders-col-text">
                          {formatOrderDateTime(order.orderDate)}
                        </div>
                        <div className="orders-col-right">{order.itemCount}</div>
                        <div className="orders-col-total">
                          {formatCurrency(order.totalAmount)}
                        </div>
                        <div>
                          <StatusBadge status={order.status} />
                        </div>
                        <div className="orders-col-text">{order.paymentMethod}</div>
                        {renderRowActions(order, isExpanded)}
                      </div>
                      {isExpanded && (
                        <div className="orders-expanded">
                          <div className="orders-expanded-inner">
                            <h4 className="orders-expanded-title">Order Details</h4>
                            <OrderItemsDetail items={getOrderItems(order)} />
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Mobile cards */}
            <div className="orders-mobile-list">
              {paginatedOrders.map((order) => {
                const isExpanded = expandedId === order.id
                const isCancelled = order.status?.toLowerCase() === 'cancelled'
                return (
                  <div
                    key={order.id}
                    className={`orders-mobile-card glass-panel${isExpanded ? ' expanded' : ''}${isCancelled ? ' cancelled' : ''}`}
                    onClick={() => toggleExpand(order)}
                  >
                    <div className="orders-mobile-top">
                      <div>
                        <div
                          className={`orders-col-id${isCancelled ? ' strikethrough' : ''}`}
                          style={{ marginBottom: 8 }}
                        >
                          #{order.orderNumber}
                        </div>
                        <CustomerCell order={order} />
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="orders-mobile-meta">
                      <div className="orders-mobile-meta-item">
                        <span className="orders-mobile-meta-label">Served By</span>
                        <span className="orders-mobile-meta-value">{order.servedBy}</span>
                      </div>
                      <div className="orders-mobile-meta-item">
                        <span className="orders-mobile-meta-label">Date / Time</span>
                        <span className="orders-mobile-meta-value">
                          {formatOrderDateTime(order.orderDate)}
                        </span>
                      </div>
                      <div className="orders-mobile-meta-item">
                        <span className="orders-mobile-meta-label">Items</span>
                        <span className="orders-mobile-meta-value">{order.itemCount}</span>
                      </div>
                      <div className="orders-mobile-meta-item">
                        <span className="orders-mobile-meta-label">Payment</span>
                        <span className="orders-mobile-meta-value">{order.paymentMethod}</span>
                      </div>
                    </div>
                    <div className="orders-mobile-footer">
                      <span className="orders-col-total">{formatCurrency(order.totalAmount)}</span>
                      <div className="orders-mobile-actions" onClick={(e) => e.stopPropagation()}>
                        {renderRowActions(order, isExpanded)}
                      </div>
                    </div>
                    {isExpanded && (
                      <div style={{ marginTop: 16 }}>
                        <h4 className="orders-expanded-title">Order Details</h4>
                        <OrderItemsDetail items={getOrderItems(order)} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="orders-pagination">
              <span className="orders-pagination-info">
                Showing {startEntry} to {endEntry} of {filteredOrders.length} entries
              </span>
              <div className="orders-pagination-btns">
                <button
                  type="button"
                  className="orders-page-btn"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  aria-label="Previous page"
                >
                  <span className="material-symbols-outlined icon-sm">chevron_left</span>
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (safePage <= 3) {
                    pageNum = i + 1
                  } else if (safePage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = safePage - 2 + i
                  }
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      className={`orders-page-btn${safePage === pageNum ? ' active' : ''}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                <button
                  type="button"
                  className="orders-page-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  aria-label="Next page"
                >
                  <span className="material-symbols-outlined icon-sm">chevron_right</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
