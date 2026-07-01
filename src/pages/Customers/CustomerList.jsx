import { useState, useEffect } from 'react'
import { customerService } from '../../services/customerService'
import { orderService } from '../../services/orderService'
import LoadingSpinner from '../../components/LoadingSpinner'
import CustomerProfilePanel from './CustomerProfilePanel'
import { getInitials } from '../../utils/formatters'
import './CustomerList.css'

const MOCK_CUSTOMERS = [
  { CustomerID: 1, FullName: 'Eleanor Vance', Phone: '+1 (555) 019-2834', Email: 'e.vance@example.com', JoinDate: '2022-03-15T00:00:00', LoyaltyPoints: 2450 },
  { CustomerID: 2, FullName: 'James Declan', Phone: '+1 (555) 019-1122', Email: 'j.declan@example.com', JoinDate: '2023-11-01T00:00:00', LoyaltyPoints: 850 },
  { CustomerID: 3, FullName: 'Sarah Mitchell', Phone: '+1 (555) 019-3344', Email: 's.mitchell@example.com', JoinDate: '2021-01-20T00:00:00', LoyaltyPoints: 5120 },
  { CustomerID: 4, FullName: 'Robert Torres', Phone: '+1 (555) 019-5566', Email: 'r.torres@example.com', JoinDate: '2024-08-10T00:00:00', LoyaltyPoints: 120 },
]

export const getCustomerTier = (points) => {
  if (points >= 5000) return { name: 'Platinum', class: 'tier-platinum', next: 10000 }
  if (points >= 2000) return { name: 'Gold', class: 'tier-gold', next: 5000 }
  if (points >= 500) return { name: 'Silver', class: 'tier-silver', next: 2000 }
  return { name: 'Bronze', class: 'tier-bronze', next: 500 }
}

export default function CustomerList() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTier, setActiveTier] = useState('All Tiers')
  
  // Panel state
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [customerOrders, setCustomerOrders] = useState([])
  const [isPanelOpen, setIsPanelOpen] = useState(false)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    setLoading(true)
    try {
      const res = await customerService.getAll()
      setCustomers(res.data || [])
    } catch (err) {
      console.error(err)
      setCustomers(MOCK_CUSTOMERS) // fallback
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  const openCustomerPanel = async (customer) => {
    setSelectedCustomer(customer)
    setIsPanelOpen(true)
    // Fetch orders for this customer
    try {
      // In a real app we'd have an endpoint like /orders/customer/:id
      // Here we fetch all and filter for now, or just use mock data if backend isn't ready
      const res = await orderService.getAll()
      const cOrders = (res.data || []).filter(o => o.CustomerID === customer.CustomerID)
      setCustomerOrders(cOrders)
    } catch {
      // Fallback mock orders
      setCustomerOrders([
        { OrderID: 8924, OrderDate: new Date().toISOString(), TotalAmount: 7.50, Status: 'Completed', Items: 'Pour Over - Ethiopia Yirgacheffe' },
        { OrderID: 8810, OrderDate: '2023-10-12T14:20:00', TotalAmount: 22.00, Status: 'Completed', Items: 'Guatemala Antigua Beans (250g)' }
      ])
    }
  }

  const closePanel = () => {
    setIsPanelOpen(false)
    setSelectedCustomer(null)
    setCustomerOrders([])
  }

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.FullName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.Email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.Phone?.includes(searchQuery)
                          
    if (!matchesSearch) return false
    
    if (activeTier !== 'All Tiers') {
      const tier = getCustomerTier(c.LoyaltyPoints || 0).name
      if (tier !== activeTier) return false
    }
    
    return true
  })

  if (loading) return <LoadingSpinner text="Loading customers..." />

  return (
    <div className="customers-page fade-in">
      <div className="customers-header-area">
        {/* Hidden on desktop since Layout Topbar handles it, but kept for standalone layout */}
        <h2 className="headline-sm font-display text-on-surface mobile-only">Customers</h2>
      </div>
      
      {/* Search and Filter Bar */}
      <div className="cust-toolbar">
        <div className="cust-search-wrap glass-panel gold-border-focus">
          <span className="material-symbols-outlined search-icon">search</span>
          <input 
            type="text" 
            className="cust-search-input" 
            placeholder="Search customers..." 
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
        
        <div className="cust-filters no-scrollbar">
          {['All Tiers', 'Platinum', 'Gold', 'Silver', 'Bronze'].map(tier => (
            <button 
              key={tier}
              className={`cust-filter-btn ${activeTier === tier ? 'active' : ''}`}
              onClick={() => setActiveTier(tier)}
            >
              {tier === 'All Tiers' && <span className="material-symbols-outlined icon-xs">filter_list</span>}
              <span className="label-caps">{tier}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Customer Grid */}
      <div className="cust-grid">
        {filteredCustomers.length === 0 ? (
          <div className="empty-state glass-panel" style={{ gridColumn: '1 / -1', padding: 48, textAlign: 'center' }}>
            <span className="material-symbols-outlined icon-lg text-muted">group_off</span>
            <p className="mt-4 text-muted">No customers found.</p>
          </div>
        ) : (
          filteredCustomers.map(customer => {
            const tier = getCustomerTier(customer.LoyaltyPoints || 0)
            const joinDate = new Date(customer.JoinDate)
            const formattedDate = joinDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            
            return (
              <div 
                key={customer.CustomerID} 
                className="cust-card glass-panel group"
                onClick={() => openCustomerPanel(customer)}
              >
                <div className="cust-card-top">
                  <div className={`cust-avatar ${tier.class}`}>
                    {getInitials(customer.FullName)}
                  </div>
                  <div className={`cust-tier-badge ${tier.class}-badge`}>
                    {tier.name} Tier
                  </div>
                </div>
                
                <div className="cust-card-mid">
                  <h3 className="headline-sm">{customer.FullName}</h3>
                  <p className="body-sm text-muted">
                    <span className="material-symbols-outlined icon-xs">calendar_today</span>
                    Joined {formattedDate}
                  </p>
                </div>
                
                <div className="cust-card-bot">
                  <div>
                    <p className="label-caps text-muted">Points</p>
                    <p className="kpi-xl text-primary">{customer.LoyaltyPoints?.toLocaleString() || 0}</p>
                  </div>
                  <button className="cust-card-btn group-hover:border-primary group-hover:text-primary">
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Side Panel */}
      <CustomerProfilePanel 
        isOpen={isPanelOpen} 
        onClose={closePanel} 
        customer={selectedCustomer} 
        orders={customerOrders} 
      />
    </div>
  )
}
