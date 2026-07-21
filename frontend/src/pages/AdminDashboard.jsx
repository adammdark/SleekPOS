import React, { useState, useMemo } from 'react'
import { Plus, Edit2, Trash2, ArrowUpRight, TrendingUp, AlertTriangle, Layers, Calendar, IndianRupee, Archive, ClipboardList, CheckCircle, PackageOpen, Download } from 'lucide-react'
import { SalesTrendChart, TopProductsChart } from '../components/CustomChart.jsx'
import InvoicePrinter from '../components/InvoicePrinter.jsx'

const API_BASE_URL = import.meta.env.VITE_SERVER_URL || ''

const AdminDashboard = ({ products, sales, stats, onProductsUpdated, showToast }) => {
  const [activeTab, setActiveTab] = useState('overview') // 'overview', 'inventory', 'sales'
  
  // Modal toggles & active item states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [reprintInvoice, setReprintInvoice] = useState(null)

  // Product Form states
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    cost: '',
    stock: '',
    lowStockThreshold: '10'
  })

  // Stock-In quantity state
  const [stockReceivedQty, setStockReceivedQty] = useState('')

  // Submit new product
  const handleAddProduct = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_BASE_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await response.json()
      if (response.ok) {
        showToast(`Product "${data.name}" added.`, 'success')
        setIsAddModalOpen(false)
        resetForm()
        onProductsUpdated()
      } else {
        showToast(data.message || 'Error adding product', 'error')
      }
    } catch (err) {
      showToast('API Connection Error', 'error')
    }
  }

  // Submit edit details
  const handleEditProduct = async (e) => {
    e.preventDefault()
    if (!selectedProduct) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/products/${selectedProduct._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          price: Number(formData.price),
          cost: Number(formData.cost),
          lowStockThreshold: Number(formData.lowStockThreshold)
        })
      })
      const data = await response.json()
      if (response.ok) {
        showToast(`Product "${data.name}" updated successfully.`, 'success')
        setIsEditModalOpen(false)
        resetForm()
        onProductsUpdated()
      } else {
        showToast(data.message || 'Error updating product', 'error')
      }
    } catch (err) {
      showToast('API Connection Error', 'error')
    }
  }

  // Submit Stock replenishment (Stock In)
  const handleStockIn = async (e) => {
    e.preventDefault()
    if (!selectedProduct || !stockReceivedQty) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/products/${selectedProduct._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stockReceived: Number(stockReceivedQty)
        })
      })
      const data = await response.json()
      if (response.ok) {
        showToast(`Restocked ${stockReceivedQty} units for "${data.name}". New Stock: ${data.stock}`, 'success')
        setIsStockInModalOpen(false)
        setStockReceivedQty('')
        onProductsUpdated()
      } else {
        showToast(data.message || 'Error restocking product', 'error')
      }
    } catch (err) {
      showToast('API Connection Error', 'error')
    }
  }

  // Delete product
  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/products/${id}`, { method: 'DELETE' })
      if (response.ok) {
        showToast(`Product "${name}" deleted.`, 'success')
        onProductsUpdated()
      } else {
        const data = await response.json()
        showToast(data.message || 'Error deleting product', 'error')
      }
    } catch (err) {
      showToast('API Connection Error', 'error')
    }
  }

  const openEditModal = (product) => {
    setSelectedProduct(product)
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price.toString(),
      cost: product.cost.toString(),
      stock: product.stock.toString(),
      lowStockThreshold: product.lowStockThreshold.toString()
    })
    setIsEditModalOpen(true)
  }

  const openStockInModal = (product) => {
    setSelectedProduct(product)
    setStockReceivedQty('')
    setIsStockInModalOpen(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      sku: '',
      category: '',
      price: '',
      cost: '',
      stock: '',
      lowStockThreshold: '10'
    })
    setSelectedProduct(null)
  }

  // Pre-calculate margins/markup for report cards
  const marginPercentage = useMemo(() => {
    if (!stats?.summary?.totalRevenue || stats.summary.totalRevenue === 0) return 0
    const profit = stats.summary.netProfit
    return Math.round((profit / stats.summary.totalRevenue) * 100)
  }, [stats])

  return (
    <div className="space-y-6">
      
      {/* Tab Switcher Headers */}
      <div className="flex border-b border-slate-800/80 pb-px gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 px-1 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Dashboard Overview
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 border-b-2 px-1 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'inventory'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Archive className="h-4 w-4" />
          Inventory Management
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-3 border-b-2 px-1 transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'sales'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Sales Report
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: OVERVIEW INDEX */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          
          {/* Summary KPIs Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Total Revenue */}
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Revenue</span>
                <h3 className="text-2xl font-bold font-mono text-slate-100">
                  ₹{stats?.summary?.totalRevenue.toFixed(2) || '0.00'}
                </h3>
                <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
                  Gross Sales
                </span>
              </div>
              <div className="p-3 bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 rounded-xl">
                <IndianRupee className="h-5 w-5" />
              </div>
            </div>

            {/* Net Profit */}
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Net Profit</span>
                <h3 className={`text-2xl font-bold font-mono ${
                  (stats?.summary?.netProfit || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  ₹{stats?.summary?.netProfit.toFixed(2) || '0.00'}
                </h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                  Margin Rate: <span className="font-semibold text-indigo-400">{marginPercentage}%</span>
                </span>
              </div>
              <div className="p-3 bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 rounded-xl">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </div>

            {/* Total Transactions */}
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Invoices Processed</span>
                <h3 className="text-2xl font-bold font-mono text-slate-100">
                  {stats?.summary?.totalSalesCount || 0}
                </h3>
                <span className="text-[10px] text-slate-400">
                  Transactions Total
                </span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl">
                <ClipboardList className="h-5 w-5" />
              </div>
            </div>

            {/* Low Stock Alert */}
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Low Stock warnings</span>
                <h3 className="text-2xl font-bold font-mono text-slate-100">
                  {stats?.summary?.lowStockCount || 0}
                </h3>
                <span className={`text-[10px] ${
                  (stats?.summary?.lowStockCount || 0) > 0 ? 'text-amber-400 font-semibold' : 'text-slate-500'
                }`}>
                  {(stats?.summary?.lowStockCount || 0) > 0 ? 'Replenishment needed' : 'All stocks healthy'}
                </span>
              </div>
              <div className={`p-3 rounded-xl border ${
                (stats?.summary?.lowStockCount || 0) > 0
                  ? 'bg-amber-950/60 border-amber-500/20 text-amber-400 animate-pulse'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}>
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Visual SVG Graphs and Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sales Trends Chart */}
            <div className="glass-panel p-6 rounded-2xl border-slate-800 lg:col-span-8 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-indigo-400" />
                  7-Day Sales Trend Summary
                </h4>
                <span className="text-[10px] text-slate-500">Calculated in INR</span>
              </div>
              <SalesTrendChart data={stats?.dailyTrends || []} />
            </div>

            {/* Top Products Chart */}
            <div className="glass-panel p-6 rounded-2xl border-slate-800 lg:col-span-4 space-y-4">
              <h4 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-400" />
                Top 5 Selling Items
              </h4>
              <TopProductsChart data={stats?.topProducts || []} />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: INVENTORY TABLE MANAGER */}
      {/* ========================================================================= */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-indigo-400" />
              Store Stock Catalog ({products.length} Products)
            </h3>
            <button
              onClick={() => { resetForm(); setIsAddModalOpen(true); }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-xs font-semibold rounded-xl text-white shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          {/* Products Grid Table */}
          <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3.5 px-4">SKU</th>
                    <th className="py-3.5 px-4">Product Name</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4 text-right">Cost Price</th>
                    <th className="py-3.5 px-4 text-right">Selling Price</th>
                    <th className="py-3.5 px-4 text-right">Markup %</th>
                    <th className="py-3.5 px-4 text-center">In Stock</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-12 text-center text-slate-500 font-medium">
                        No products inside inventory. Click "Add Product" to create one.
                      </td>
                    </tr>
                  ) : (
                    products.map((prod) => {
                      const markup = prod.cost > 0 ? Math.round(((prod.price - prod.cost) / prod.cost) * 100) : 0
                      const isLow = prod.stock <= prod.lowStockThreshold && prod.stock > 0
                      const isOut = prod.stock === 0

                      return (
                        <tr key={prod._id} className="hover:bg-slate-900/20 transition duration-150">
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-400">{prod.sku}</td>
                          <td className="py-3.5 px-4 font-semibold text-slate-200">{prod.name}</td>
                          <td className="py-3.5 px-4 text-indigo-400 font-medium">{prod.category}</td>
                          <td className="py-3.5 px-4 text-right font-mono text-slate-400">₹{prod.cost.toFixed(2)}</td>
                          <td className="py-3.5 px-4 text-right font-mono text-emerald-400 font-bold">₹{prod.price.toFixed(2)}</td>
                          <td className="py-3.5 px-4 text-right font-mono text-indigo-400 font-semibold">{markup}%</td>
                          <td className="py-3.5 px-4 text-center font-bold font-mono text-slate-200">{prod.stock}</td>
                          <td className="py-3.5 px-4 text-center">
                            {isOut ? (
                              <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-950/40 border border-rose-500/20 text-rose-400">
                                Out of Stock
                              </span>
                            ) : isLow ? (
                              <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-950/40 border border-amber-500/20 text-amber-400">
                                Low Stock
                              </span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-medium bg-emerald-950/20 border border-emerald-500/10 text-emerald-400">
                                In Stock
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-2">
                              {/* Stock-In replenish button */}
                              <button
                                onClick={() => openStockInModal(prod)}
                                className="px-2 py-1 bg-indigo-950/80 border border-indigo-500/20 hover:border-indigo-400 hover:bg-indigo-900 text-[10px] font-bold text-indigo-300 rounded transition cursor-pointer"
                                title="Replenish stock"
                              >
                                Stock In
                              </button>
                              
                              {/* Edit details */}
                              <button
                                onClick={() => openEditModal(prod)}
                                className="p-1 text-slate-400 hover:text-white transition cursor-pointer"
                                title="Edit Product details"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteProduct(prod._id, prod.name)}
                                className="p-1 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: TRANSACTION ARCHIVES */}
      {/* ========================================================================= */}
      {activeTab === 'sales' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <ClipboardList className="h-4.5 w-4.5 text-indigo-400" />
            Billing Transaction Records ({sales.length} Invoices)
          </h3>

          <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3.5 px-4">Invoice #</th>
                    <th className="py-3.5 px-4">Date & Time</th>
                    <th className="py-3.5 px-4">Customer Details</th>
                    <th className="py-3.5 px-4">Items Summary</th>
                    <th className="py-3.5 px-4 text-center">Payment</th>
                    <th className="py-3.5 px-4 text-right">Discount</th>
                    <th className="py-3.5 px-4 text-right">Grand Total</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {sales.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-slate-500 font-medium">
                        No sales recorded yet. Process bills in the POS Terminal view.
                      </td>
                    </tr>
                  ) : (
                    sales.map((sale) => (
                      <tr key={sale._id} className="hover:bg-slate-900/20 transition duration-150">
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">{sale.invoiceNumber}</td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {new Date(sale.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          {sale.customerName ? (
                            <div className="space-y-0.5">
                              <span className="font-semibold text-slate-200 block">{sale.customerName}</span>
                              {sale.customerPhone && (
                                <span className="text-[10px] text-slate-500 font-mono">{sale.customerPhone}</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500 italic">Walk-in Customer</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 max-w-50 truncate">
                          <span className="text-slate-300" title={sale.items.map(i => `${i.name} (${i.quantity})`).join(', ')}>
                            {sale.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 rounded font-bold text-[9px] bg-slate-950 border border-slate-850 text-slate-300">
                            {sale.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-rose-400">
                          {sale.discount > 0 ? `-₹${sale.discount.toFixed(2)}` : '₹0.00'}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-emerald-400 font-bold text-sm">
                          ₹{sale.total.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => setReprintInvoice(sale)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 hover:text-white rounded border border-slate-700 text-[10px] font-bold text-slate-300 transition cursor-pointer"
                          >
                            Reprint Receipt
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL WINDOWS */}
      {/* ========================================================================= */}

      {/* MODAL 1: ADD PRODUCT */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <PackageOpen className="h-5 w-5 text-indigo-400" />
              Add Product to Inventory
            </h3>
            
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="space-y-3">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Product Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wireless Mouse"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* SKU & Category in grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">SKU / Barcode</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. TECH-MOU-01"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Category</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Electronics"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Costs & Prices in grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Cost Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      placeholder="Purchase Cost"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Selling Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      placeholder="Retail Price"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Stock levels */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Initial Stock</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 50"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Low Stock Limit</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 10"
                      value={formData.lowStockThreshold}
                      onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Actions Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-xs font-semibold rounded-xl text-white shadow-lg transition cursor-pointer"
                >
                  Create Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT PRODUCT DETAILS */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Edit2 className="h-4.5 w-4.5 text-indigo-400" />
              Edit Product Info
            </h3>
            
            <form onSubmit={handleEditProduct} className="space-y-4">
              <div className="space-y-3">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Product Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* SKU & Category */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">SKU / Barcode</label>
                    <input
                      type="text"
                      required
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Category</label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Costs & Prices */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Cost Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Selling Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Low Stock Warning */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Low Stock Limit</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.lowStockThreshold}
                    onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-xs font-semibold rounded-xl text-white shadow-lg transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: STOCK IN (REPLENISH) */}
      {isStockInModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Download className="h-4.5 w-4.5 text-indigo-400" />
              Stock-In Replenishment
            </h3>
            
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 space-y-1.5 text-xs text-slate-300">
              <p>Product: <span className="font-semibold text-slate-100">{selectedProduct.name}</span></p>
              <p>SKU: <span className="font-mono text-slate-400">{selectedProduct.sku}</span></p>
              <p>Current Stock: <span className="font-bold text-indigo-400 font-mono">{selectedProduct.stock} units</span></p>
            </div>

            <form onSubmit={handleStockIn} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Quantity Received</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 25"
                  value={stockReceivedQty}
                  onChange={(e) => setStockReceivedQty(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-indigo-400 font-mono font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsStockInModalOpen(false)}
                  className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-xs font-semibold rounded-xl text-white shadow-lg transition cursor-pointer"
                >
                  Add to Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Reprint Printer Modal Overlay */}
      {reprintInvoice && (
        <InvoicePrinter 
          invoice={reprintInvoice} 
          onClose={() => setReprintInvoice(null)} 
        />
      )}
    </div>
  )
}

export default AdminDashboard
