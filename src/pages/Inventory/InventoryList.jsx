import { useState, useEffect } from 'react'
import { inventoryService } from '../../services/inventoryService'
import LoadingSpinner from '../../components/LoadingSpinner'
import './InventoryList.css'

const MOCK_INVENTORY = [
  { InventoryID: 1, ItemName: 'Ethiopia Yirgacheffe', Category: 'Single Origin Roast', Supplier: 'Atlas Coffee Importers', Unit: 'kg', Quantity: 4.5, ReorderLevel: 15.0, Image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCF_kVWnCTrmSbPiKsS5gAtRgz30i3HcC1H_XU8eqHcmEhiawa0G7GHOFq6ZY0m9qkn8Vv3Nr9Vx1D8Zz_xaVdbMBUDJR4Hb2S8_4Z3dX_OYy0YrfoxszvvEXIw2CK64vo7xCCQFPSMpQS-GzndkK_3rmSFj-z2nystWeC9hZ8dLMolcqJo0cFN0J-XkyEm8ss7ZJQE9Pj3x-Qo9E1_Rb5kU5PQVNYq_XtRAjXHPQ6sbnSp6-Di-R_gv84NvMvGJSLCx_CtGA30bmX_' },
  { InventoryID: 2, ItemName: 'Oat Milk (Barista Edition)', Category: 'Consumables', Supplier: 'Oatly Direct', Unit: 'Carton (1L)', Quantity: 24, ReorderLevel: 30, Icon: 'local_drink' },
  { InventoryID: 3, ItemName: 'Ceramic Cups (8oz)', Category: 'Retail & Serviceware', Supplier: 'Kinto Japan', Unit: 'Units', Quantity: 142, ReorderLevel: 40, Image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA__v0nBlXLjX3rBr5gVPgVZ9u-VntfkpEUX3x3ABCy9ZWrswlMOMbWXuDhkG7MujnxF84toTc-VW7Yw48cusRCAGGz1OMTTd10ZZH3l4uj1grVdFZGmR7UJrihD5qoTEAB86lBnQS7TFsAswk1ipRU858JniaELkkZ8jOTmIct1IpBJoC3XaQ61kVaRBIXw2RhEHZ8VKmHJjPL-MqXqscXpayrgylhcOLCfacWsJhdTqoA4OFNrGZ087HHlU6yItr1w6NoHwtySOs7' },
  { InventoryID: 4, ItemName: 'Almond Croissants (Frozen)', Category: 'Pastries', Supplier: 'Local Patisserie', Unit: 'Boxes (12)', Quantity: 18, ReorderLevel: 5, Icon: 'bakery_dining' },
]

export default function InventoryList() {
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadInventory()
  }, [])

  const loadInventory = async () => {
    setLoading(true)
    try {
      const res = await inventoryService.getAll()
      setInventory(res.data || [])
    } catch (err) {
      console.error(err)
      setInventory(MOCK_INVENTORY)
    } finally {
      setLoading(false)
    }
  }

  const filteredInventory = inventory.filter(item => 
    item.ItemName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.Category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.Supplier?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatus = (qty, reorderLevel) => {
    if (qty <= reorderLevel * 0.5) return 'critical'
    if (qty <= reorderLevel) return 'warning'
    return 'healthy'
  }

  const criticalItems = inventory.filter(i => getStatus(i.Quantity, i.ReorderLevel) === 'critical')
  
  if (loading) return <LoadingSpinner text="Loading inventory..." />

  return (
    <div className="inventory-page fade-in">
      {/* Warning Banner */}
      {criticalItems.length > 0 && (
        <div className="inv-alert-banner shadow-error-glow mb-section-margin">
          <div className="flex items-center gap-4">
            <div className="inv-alert-icon">
              <span className="material-symbols-outlined text-error">warning</span>
            </div>
            <div>
              <h3 className="headline-sm text-[18px] text-error">Critical Stock Alert</h3>
              <p className="body-sm text-muted mt-1">
                {criticalItems.length} items are below their minimum reorder threshold. Immediate action required to prevent service disruption.
              </p>
            </div>
          </div>
          <button className="inv-alert-btn">Review Shortages</button>
        </div>
      )}

      {/* Header & Actions */}
      <div className="inv-header-area">
        <div>
          <h2 className="headline-md font-display text-on-surface">Inventory Matrix</h2>
          <p className="body-md text-muted mt-2">Manage raw materials, consumables, and retail stock.</p>
        </div>
        <div className="inv-actions">
          <button className="btn-outline glow-hover rounded-full flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
            Record Restock
          </button>
          <button className="btn-primary shadow-glow-primary rounded-full flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="glass-card inv-table-card">
        {/* Table Header */}
        <div className="inv-grid-row inv-grid-header">
          <div>Item Name</div>
          <div>Supplier</div>
          <div>Unit</div>
          <div>Quantity & Health</div>
          <div className="text-right">Reorder Lvl</div>
          <div className="text-center">Status</div>
        </div>

        {/* Table Body */}
        <div className="inv-table-body">
          {filteredInventory.length === 0 ? (
            <div className="p-8 text-center text-muted">No inventory items found.</div>
          ) : (
            filteredInventory.map(item => {
              const status = getStatus(item.Quantity, item.ReorderLevel)
              
              let statusLabel = 'Optimal'
              let statusClass = 'status-healthy'
              let progressClass = 'progress-healthy'
              let textClass = 'text-primary'
              let barWidth = Math.min((item.Quantity / (item.ReorderLevel * 2)) * 100, 100)
              
              if (status === 'critical') {
                statusLabel = 'Critical'
                statusClass = 'status-critical'
                progressClass = 'progress-critical'
                textClass = 'text-error'
                barWidth = Math.max((item.Quantity / item.ReorderLevel) * 50, 10)
              } else if (status === 'warning') {
                statusLabel = 'Low Stock'
                statusClass = 'status-warning'
                progressClass = 'progress-warning'
                textClass = 'text-secondary'
                barWidth = 50 + Math.min(((item.Quantity - (item.ReorderLevel * 0.5)) / (item.ReorderLevel * 0.5)) * 50, 50)
              }

              return (
                <div key={item.InventoryID} className="inv-grid-row inv-row-hover group">
                  <div className="flex items-center gap-3">
                    <div className="inv-item-thumb">
                      {item.Image ? (
                        <img src={item.Image} alt={item.ItemName} />
                      ) : (
                        <span className="material-symbols-outlined text-outline">
                          {item.Icon || 'inventory_2'}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="body-md text-on-surface font-medium group-hover-primary transition-colors">
                        {item.ItemName}
                      </p>
                      <p className="body-sm text-[12px] text-muted">{item.Category}</p>
                    </div>
                  </div>
                  
                  <div className="body-sm text-muted">{item.Supplier || 'Unknown'}</div>
                  <div className="body-sm text-muted">{item.Unit}</div>
                  
                  <div className="inv-progress-col pr-8">
                    <div className="flex justify-between items-end">
                      <span className={`kpi-xl text-[20px] leading-none ${textClass}`}>{item.Quantity}</span>
                    </div>
                    <div className="inv-progress-track">
                      <div className={`inv-progress-fill ${progressClass}`} style={{ width: `${barWidth}%` }}></div>
                    </div>
                  </div>
                  
                  <div className="body-sm text-muted text-right">{item.ReorderLevel}</div>
                  
                  <div className="flex justify-center">
                    <span className={`inv-status-badge ${statusClass}`}>
                      {statusLabel}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
