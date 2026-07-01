import { getInitials, formatCurrency, formatDateTime } from '../../utils/formatters'
import { getCustomerTier } from './CustomerList'
import './CustomerProfilePanel.css'

export default function CustomerProfilePanel({ isOpen, onClose, customer, orders }) {
  if (!customer) return null
  
  const tier = getCustomerTier(customer.LoyaltyPoints || 0)
  
  // Progress calculations
  const currentPoints = customer.LoyaltyPoints || 0
  const nextTierPoints = tier.next
  let progressPercent = 100
  let pointsUntilNext = 0
  
  if (tier.name !== 'Platinum') { // Assuming Platinum is top tier
    // We calculate progress from 0 for simplicity, or we could calculate from previous tier base
    progressPercent = Math.min((currentPoints / nextTierPoints) * 100, 100)
    pointsUntilNext = nextTierPoints - currentPoints
  }

  return (
    <>
      <div 
        className={`drawer-overlay ${isOpen ? 'open' : ''}`} 
        onClick={onClose}
      />
      <div className={`side-panel ${isOpen ? 'open' : ''}`} id="sidePanel">
        <div className="panel-content">
          {/* Header */}
          <div className="panel-header">
            <button className="panel-close-btn" onClick={onClose}>
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className={`panel-badge ${tier.class}-badge`}>
              <span className="material-symbols-outlined icon-xs fill-current">star</span>
              {tier.name} Member
            </div>
          </div>
          
          {/* Profile Info */}
          <div className="profile-info text-center">
            <div className={`profile-avatar ${tier.class}`}>
              {getInitials(customer.FullName)}
            </div>
            <h2 className="headline-lg text-on-surface mb-2">{customer.FullName}</h2>
            
            <p className="body-md text-muted flex-center gap-2">
              <span className="material-symbols-outlined icon-sm">mail</span> 
              {customer.Email || 'No email provided'}
            </p>
            <p className="body-md text-muted flex-center gap-2 mt-2">
              <span className="material-symbols-outlined icon-sm">phone_iphone</span> 
              {customer.Phone || 'No phone provided'}
            </p>
          </div>
          
          {/* Loyalty Progress */}
          <div className="loyalty-card bg-surface">
            <div className="loyalty-bg-icon">
              <span className="material-symbols-outlined text-[150px]">workspace_premium</span>
            </div>
            
            <div className="loyalty-content">
              <div className="loyalty-balance">
                <p className="label-caps text-muted tracking-widest mb-2">Current Balance</p>
                <p className="kpi-xl text-primary leading-none">
                  {currentPoints.toLocaleString()}
                  <span className="text-xl text-primary-dim ml-2">pts</span>
                </p>
              </div>
              
              {tier.name !== 'Platinum' && (
                <div className="loyalty-progress-area mt-6">
                  <div className="progress-labels">
                    <span>{tier.name.toUpperCase()}</span>
                    <span>NEXT ({nextTierPoints.toLocaleString()} pts)</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${progressPercent}%` }}>
                      <div className="progress-shimmer"></div>
                    </div>
                  </div>
                  <p className="progress-text">{pointsUntilNext.toLocaleString()} points until next tier</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Order History */}
          <div className="order-history flex-1">
            <h4 className="headline-sm border-b pb-4 mb-4">Recent Orders</h4>
            
            <div className="order-list">
              {orders.length === 0 ? (
                <p className="text-muted text-center py-4">No recent orders</p>
              ) : (
                orders.map(order => {
                  const isPos = true; // Simulating POS vs online icon
                  
                  return (
                    <div key={order.OrderID} className="order-item group">
                      <div className="order-item-left">
                        <div className="order-icon-wrap group-hover-text-primary">
                          <span className="material-symbols-outlined">
                            {isPos ? 'local_cafe' : 'shopping_bag'}
                          </span>
                        </div>
                        <div>
                          <p className="body-md text-on-surface mb-1">
                            {order.Items || `Order #${order.OrderID}`}
                          </p>
                          <p className="body-sm text-muted text-xs">
                            {formatDateTime(order.OrderDate)} • Order #{order.OrderID}
                          </p>
                        </div>
                      </div>
                      <div className="order-item-right text-right">
                        <p className="body-md text-on-surface font-medium">{formatCurrency(order.TotalAmount)}</p>
                        <p className="label-caps text-primary text-xs mt-1">
                          +{Math.floor((order.TotalAmount || 0) * 2)} pts
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
          
          {/* Actions */}
          <div className="panel-actions">
            <button className="btn-primary flex-1 py-3 text-sm">New Order</button>
            <button className="btn-outline flex-1 py-3 text-sm">Edit Profile</button>
          </div>
        </div>
      </div>
    </>
  )
}
