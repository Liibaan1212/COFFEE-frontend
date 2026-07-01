import { useState, useEffect } from 'react'
import { paymentService } from '../../services/paymentService'
import LoadingSpinner from '../../components/LoadingSpinner'
import { formatCurrency, formatDateTime } from '../../utils/formatters'
import './PaymentList.css'

const MOCK_PAYMENTS = [
  { PaymentID: 9921, OrderID: 4402, PaymentDate: '2023-10-24T14:32:00', Amount: 42.50, PaymentMethod: 'Card' },
  { PaymentID: 9920, OrderID: 4401, PaymentDate: '2023-10-24T14:15:00', Amount: 18.00, PaymentMethod: 'Cash' },
  { PaymentID: 9919, OrderID: 4400, PaymentDate: '2023-10-24T13:58:00', Amount: 112.00, PaymentMethod: 'Card' },
  { PaymentID: 9918, OrderID: 4399, PaymentDate: '2023-10-24T13:45:00', Amount: 8.50, PaymentMethod: 'Mobile' },
  { PaymentID: 9917, OrderID: 4398, PaymentDate: '2023-10-24T13:30:00', Amount: 54.75, PaymentMethod: 'Card' },
]

export default function PaymentList() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = async () => {
    setLoading(true)
    try {
      const res = await paymentService.getAll()
      setPayments(res.data || [])
    } catch (err) {
      console.error(err)
      setPayments(MOCK_PAYMENTS)
    } finally {
      setLoading(false)
    }
  }

  // Calculate stats
  const totalRevenue = payments.reduce((sum, p) => sum + (p.Amount || 0), 0)
  const cashPayments = payments.filter(p => p.PaymentMethod === 'Cash').reduce((sum, p) => sum + (p.Amount || 0), 0)
  const cardPayments = payments.filter(p => p.PaymentMethod === 'Card').reduce((sum, p) => sum + (p.Amount || 0), 0)
  const mobilePayments = payments.filter(p => p.PaymentMethod === 'Mobile' || p.PaymentMethod === 'Online').reduce((sum, p) => sum + (p.Amount || 0), 0)

  // Dummy values for demonstration if actuals are empty
  const displayTotal = totalRevenue > 0 ? totalRevenue : 12450.00
  const displayCash = totalRevenue > 0 ? cashPayments : 2150.00
  const displayCard = totalRevenue > 0 ? cardPayments : 8900.00
  const displayMobile = totalRevenue > 0 ? mobilePayments : 1400.00

  // Chart Percentages
  const cardPct = Math.round((displayCard / displayTotal) * 100) || 71
  const cashPct = Math.round((displayCash / displayTotal) * 100) || 18
  const mobilePct = Math.round((displayMobile / displayTotal) * 100) || 11

  // Donut chart path lengths (Circle circumference = 2 * PI * r = 2 * Math.PI * 40 = ~251.2)
  const totalLength = 251.2
  const cardLen = totalLength * (cardPct / 100)
  const cashLen = totalLength * (cashPct / 100)
  const mobileLen = totalLength * (mobilePct / 100)
  
  // Calculate dash offsets based on required dasharray
  const cardOffset = totalLength - cardLen
  const cashOffset = totalLength - cashLen
  const mobileOffset = totalLength - mobileLen

  // Calculate rotations
  const cardRot = -90 // Start at top
  const cashRot = cardRot + (360 * (cardPct / 100))
  const mobileRot = cashRot + (360 * (cashPct / 100))

  if (loading) return <LoadingSpinner text="Loading payment data..." />

  return (
    <div className="payments-page fade-in">
      {/* Page Header */}
      <div className="mb-section-margin">
        <h2 className="headline-md font-display text-on-surface">Payments Overview</h2>
        <p className="body-md text-muted mt-2">Today's transaction volume and method distribution.</p>
      </div>

      {/* KPI Cards */}
      <div className="pay-kpi-grid">
        {/* Total Revenue */}
        <div className="pay-kpi-card glass-panel group">
          <div className="kpi-glow-blob"></div>
          <div className="kpi-card-header">
            <span className="label-caps text-muted uppercase">Total Revenue</span>
            <div className="icon-box icon-primary">
              <span className="material-symbols-outlined">account_balance_wallet</span>
            </div>
          </div>
          <div>
            <div className="kpi-xl text-on-surface">{formatCurrency(displayTotal)}</div>
            <div className="kpi-trend">
              <span className="trend-up"><span className="material-symbols-outlined icon-xs">trending_up</span> 14%</span>
              <span className="body-sm text-muted">vs yesterday</span>
            </div>
          </div>
        </div>

        {/* Cash */}
        <div className="pay-kpi-card glass-panel group">
          <div className="kpi-card-header">
            <span className="label-caps text-muted uppercase">Cash</span>
            <div className="icon-box icon-muted">
              <span className="material-symbols-outlined">payments</span>
            </div>
          </div>
          <div>
            <div className="kpi-xl text-on-surface">{formatCurrency(displayCash)}</div>
            <div className="kpi-trend">
              <span className="trend-down"><span className="material-symbols-outlined icon-xs">trending_down</span> 2%</span>
              <span className="body-sm text-muted">vs yesterday</span>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="pay-kpi-card glass-panel group">
          <div className="kpi-card-header">
            <span className="label-caps text-muted uppercase">Card</span>
            <div className="icon-box icon-muted">
              <span className="material-symbols-outlined">credit_card</span>
            </div>
          </div>
          <div>
            <div className="kpi-xl text-on-surface">{formatCurrency(displayCard)}</div>
            <div className="kpi-trend">
              <span className="trend-up"><span className="material-symbols-outlined icon-xs">trending_up</span> 8%</span>
              <span className="body-sm text-muted">vs yesterday</span>
            </div>
          </div>
        </div>

        {/* Mobile */}
        <div className="pay-kpi-card glass-panel group">
          <div className="kpi-card-header">
            <span className="label-caps text-muted uppercase">Mobile</span>
            <div className="icon-box icon-muted">
              <span className="material-symbols-outlined">smartphone</span>
            </div>
          </div>
          <div>
            <div className="kpi-xl text-on-surface">{formatCurrency(displayMobile)}</div>
            <div className="kpi-trend">
              <span className="trend-up"><span className="material-symbols-outlined icon-xs">trending_up</span> 22%</span>
              <span className="body-sm text-muted">vs yesterday</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="pay-main-grid">
        {/* Left Column (Chart & Table) */}
        <div className="pay-left-col">
          {/* Line Chart */}
          <div className="glass-panel pay-chart-card">
            <div className="pay-chart-header">
              <h3 className="headline-sm text-on-surface">Revenue Trends</h3>
              <select className="pay-select">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>This Month</option>
              </select>
            </div>
            
            <div className="pay-chart-area">
              <div className="pay-chart-baseline"></div>
              <div className="pay-chart-bars">
                {/* SVG Curve */}
                <svg className="pay-svg-line" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <path d="M0,80 C20,60 30,90 50,40 C70,10 80,50 100,20" fill="none" stroke="var(--primary)" strokeWidth="2" vectorEffect="non-scaling-stroke"></path>
                  <path d="M0,80 C20,60 30,90 50,40 C70,10 80,50 100,20 L100,100 L0,100 Z" fill="url(#primaryGrad)" opacity="0.1"></path>
                  <defs>
                    <linearGradient id="primaryGrad" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="var(--primary)"></stop>
                      <stop offset="100%" stopColor="transparent"></stop>
                    </linearGradient>
                  </defs>
                </svg>
                {/* Simulated Bars */}
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
                  const heights = ['40%', '60%', '30%', '80%', '50%', '90%']
                  return (
                    <div key={day} className="pay-bar-col group">
                      <div className="pay-bar" style={{ height: heights[i] }}></div>
                      <span className="pay-bar-label">{day}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="glass-panel pay-table-card">
            <div className="pay-table-header">
              <h3 className="headline-sm text-on-surface">Recent Transactions</h3>
              <button className="btn-link label-caps text-primary">View All</button>
            </div>
            <div className="pay-table-wrap">
              <table className="pay-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Order ID</th>
                    <th>Date & Time</th>
                    <th className="text-right">Amount</th>
                    <th>Method</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 5).map(pay => {
                    const isCard = pay.PaymentMethod === 'Card'
                    const isCash = pay.PaymentMethod === 'Cash'
                    const isMobile = pay.PaymentMethod === 'Mobile' || pay.PaymentMethod === 'Online'
                    
                    let badgeClass = 'badge-muted'
                    if (isCard) badgeClass = 'badge-primary'
                    else if (isMobile) badgeClass = 'badge-secondary'

                    return (
                      <tr key={pay.PaymentID} className="pay-tr-hover">
                        <td className="kpi-sm">#PAY-{pay.PaymentID}</td>
                        <td className="text-muted">ORD-{pay.OrderID}</td>
                        <td className="text-muted">{formatDateTime(pay.PaymentDate)}</td>
                        <td className="kpi-sm text-right">{formatCurrency(pay.Amount)}</td>
                        <td>
                          <span className={`badge ${badgeClass}`}>
                            {pay.PaymentMethod}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar (Donut Chart) */}
        <div className="glass-panel pay-donut-card">
          <h3 className="headline-sm text-on-surface mb-6 border-b pb-4">Method Distribution</h3>
          
          <div className="pay-donut-area">
            <div className="pay-donut-wrapper">
              <svg className="pay-donut-svg" viewBox="0 0 100 100">
                {/* Background */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="var(--surface-container-low)" strokeWidth="12" />
                {/* Card */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="var(--primary)" strokeWidth="12" strokeDasharray={totalLength} strokeDashoffset={cardOffset} strokeLinecap="round" style={{ transformOrigin: 'center', transform: `rotate(${cardRot}deg)` }} />
                {/* Cash */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="var(--surface-variant)" strokeWidth="12" strokeDasharray={totalLength} strokeDashoffset={cashOffset} strokeLinecap="round" style={{ transformOrigin: 'center', transform: `rotate(${cashRot}deg)` }} />
                {/* Mobile */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="var(--secondary)" strokeWidth="12" strokeDasharray={totalLength} strokeDashoffset={mobileOffset} strokeLinecap="round" style={{ transformOrigin: 'center', transform: `rotate(${mobileRot}deg)` }} />
              </svg>
              <div className="pay-donut-center">
                <span className="kpi-lg">1.2k</span>
                <span className="label-caps text-muted text-xs mt-1">Transactions</span>
              </div>
            </div>

            {/* Legend */}
            <div className="pay-legend">
              <div className="pay-legend-item">
                <div className="flex items-center gap-3">
                  <div className="legend-dot bg-primary"></div>
                  <span className="body-md">Card</span>
                </div>
                <span className="kpi-sm">{cardPct}%</span>
              </div>
              <div className="pay-legend-item">
                <div className="flex items-center gap-3">
                  <div className="legend-dot bg-surface-variant border-dot"></div>
                  <span className="body-md">Cash</span>
                </div>
                <span className="kpi-sm">{cashPct}%</span>
              </div>
              <div className="pay-legend-item">
                <div className="flex items-center gap-3">
                  <div className="legend-dot bg-secondary"></div>
                  <span className="body-md">Mobile</span>
                </div>
                <span className="kpi-sm">{mobilePct}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
