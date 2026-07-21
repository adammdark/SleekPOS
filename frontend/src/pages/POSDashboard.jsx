import React, { useState, useMemo } from 'react'
import { ShoppingCart, Search, Trash2, Plus, Minus, CreditCard, User, Phone, CheckCircle, Ban } from 'lucide-react'
import InvoicePrinter from '../components/InvoicePrinter.jsx'

const API_BASE_URL = import.meta.env.VITE_SERVER_URL || ''

const POSDashboard = ({ products, onSaleCompleted, showToast }) => {
  const [cart, setCart] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [discount, setDiscount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  
  // Customer details
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  
  // Checkout invoice modal state
  const [activeInvoice, setActiveInvoice] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 1. Compute unique categories from database products list
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category))
    return ['All', ...Array.from(cats)]
  }, [products])

  // 2. Filter products by search query and category
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.sku.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [products, searchQuery, selectedCategory])

  // 3. Cart Actions
  const addToCart = (product) => {
    if (product.stock === 0) {
      showToast(`"${product.name}" is out of stock!`, 'error')
      return
    }

    const existingCartItem = cart.find(item => item.productId === product._id)
    if (existingCartItem) {
      if (existingCartItem.quantity >= product.stock) {
        showToast(`Stock limit reached for "${product.name}" (${product.stock} available).`, 'warning')
        return
      }
      setCart(cart.map(item => 
        item.productId === product._id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
          : item
      ))
    } else {
      setCart([...cart, {
        productId: product._id,
        sku: product.sku,
        name: product.name,
        price: product.price,
        quantity: 1,
        stock: product.stock,
        total: product.price
      }])
      showToast(`Added "${product.name}" to cart.`, 'success')
    }
  }

  const updateCartQuantity = (productId, change) => {
    const item = cart.find(i => i.productId === productId)
    if (!item) return

    const newQty = item.quantity + change
    if (newQty <= 0) {
      removeFromCart(productId)
      return
    }

    if (newQty > item.stock) {
      showToast(`Only ${item.stock} units are in stock.`, 'warning')
      return
    }

    setCart(cart.map(i => 
      i.productId === productId 
        ? { ...i, quantity: newQty, total: newQty * i.price }
        : i
    ))
  }

  const removeFromCart = (productId) => {
    const item = cart.find(i => i.productId === productId)
    setCart(cart.filter(i => i.productId !== productId))
    if (item) {
      showToast(`Removed "${item.name}" from cart.`, 'success')
    }
  }

  const clearCart = () => {
    setCart([])
    setDiscount(0)
    setCustomerName('')
    setCustomerPhone('')
  }

  // 4. Cart Financial Summaries
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.total, 0)
  }, [cart])

  const tax = useMemo(() => {
    return subtotal * 0.10 // 10% tax rate
  }, [subtotal])

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal + tax - Number(discount || 0))
  }, [subtotal, tax, discount])

  // 5. Checkout Request to MERN API
  const handleCheckout = async (e) => {
    e.preventDefault()
    if (cart.length === 0) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          })),
          discount: Number(discount),
          paymentMethod,
          customerName: customerName.trim() || undefined,
          customerPhone: customerPhone.trim() || undefined
        })
      })

      const data = await response.json()

      if (response.ok) {
        showToast('Transaction completed successfully!', 'success')
        setActiveInvoice(data) // Open print receipt modal
        clearCart()
        onSaleCompleted() // Sync DB updates
      } else {
        showToast(data.message || 'Checkout failed', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast('Error connecting to backend API', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT: Product Catalog Section (Grid spanning 8 cols) */}
      <section className="lg:col-span-8 space-y-6">
        
        {/* Category bar and search header */}
        <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search products by name or SKU/barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Quick Categories filter */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full md:max-w-[320px]">
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl space-y-2">
            <p className="text-slate-400 text-sm">No products found matching filters</p>
            <p className="text-xs text-slate-600">Try adjusting your search criteria or add new stocks in Admin console.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {filteredProducts.map((prod) => {
              const cartQty = cart.find(item => item.productId === prod._id)?.quantity || 0
              const isLow = prod.stock <= prod.lowStockThreshold && prod.stock > 0
              const isOut = prod.stock === 0
              
              return (
                <div
                  key={prod._id}
                  onClick={() => addToCart(prod)}
                  className={`glass-panel p-4 rounded-2xl border transition duration-200 select-none flex flex-col justify-between h-44 cursor-pointer relative group ${
                    isOut 
                      ? 'border-slate-900 opacity-60' 
                      : 'hover:border-indigo-500/50 hover:bg-slate-900/30'
                  }`}
                >
                  {/* Cart count overlay indicator */}
                  {cartQty > 0 && (
                    <span className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-lg shadow-indigo-500/30 animate-scale-up">
                      {cartQty}
                    </span>
                  )}

                  {/* Product Details */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-semibold text-indigo-400 tracking-wider">
                      {prod.category}
                    </span>
                    <h3 className="font-semibold text-sm text-slate-100 line-clamp-2 pr-4 group-hover:text-indigo-300 transition-colors">
                      {prod.name}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono">SKU: {prod.sku}</p>
                  </div>

                  {/* Stock Status Badge & Price */}
                  <div className="flex justify-between items-end mt-4 pt-3 border-t border-slate-800/40">
                    <div className="text-left">
                      <span className="text-xs text-slate-500 block">Selling Price</span>
                      <span className="text-base font-bold text-emerald-400 font-mono">₹{prod.price.toFixed(2)}</span>
                    </div>

                    <div className="text-right">
                      {isOut ? (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-rose-950/50 border border-rose-500/30 text-rose-400 flex items-center gap-1">
                          <Ban className="h-2.5 w-2.5" /> Out of stock
                        </span>
                      ) : isLow ? (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-950/50 border border-amber-500/30 text-amber-400">
                          {prod.stock} Left (Low)
                        </span>
                      ) : (
                        <span className="text-[9px] font-medium px-2 py-0.5 rounded bg-emerald-950/30 border border-emerald-500/20 text-slate-300">
                          {prod.stock} In Stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* RIGHT: Cart & Checkout Checkout Panel (4 cols) */}
      <aside className="lg:col-span-4 sticky top-22">
        <div className="glass-panel rounded-2xl flex flex-col border border-slate-800/80 shadow-2xl">
          {/* Header */}
          <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-indigo-400" />
              Active Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 px-2 py-1 rounded bg-rose-950/20 border border-rose-900/30 transition cursor-pointer"
              >
                Reset Cart
              </button>
            )}
          </div>

          {/* Cart list items */}
          <div className="p-4 overflow-y-auto max-h-[30vh] divide-y divide-slate-800/40 min-h-37.5">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-2 text-slate-500 py-8">
                <ShoppingCart className="h-8 w-8 opacity-25" />
                <p className="text-xs">Cart is currently empty.</p>
                <p className="text-[10px] text-slate-600">Select items from the catalog on the left to start billing.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.productId} className="py-3 flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-slate-200 truncate">{item.name}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">₹{item.price.toFixed(2)} each</span>
                  </div>
                  
                  {/* Qty adjustments */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateCartQuantity(item.productId, -1)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 hover:text-slate-100 transition cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold font-mono text-slate-200 w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.productId, 1)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 hover:text-slate-100 transition cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition ml-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Form for Customer details and Checkout */}
          <form onSubmit={handleCheckout} className="p-4 border-t border-slate-800/80 bg-slate-900/30 space-y-4">
            
            {/* Customer Inputs (Name and Phone) */}
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <User className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Customer Name (optional)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800/60 rounded-lg py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Customer Phone (optional)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800/60 rounded-lg py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-1.5 border-t border-dashed border-slate-850 pt-3 text-xs text-slate-400">
              <div className="flex justify-between font-mono">
                <span>Subtotal:</span>
                <span className="text-slate-200 font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>Sales Tax (10%):</span>
                <span className="text-slate-200 font-semibold">₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center gap-4">
                <span>Discount (₹):</span>
                <input
                  type="number"
                  min="0"
                  max={subtotal + tax}
                  step="0.01"
                  value={discount === 0 ? '' : discount}
                  placeholder="0.00"
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                  className="w-20 bg-slate-950 border border-slate-800/80 rounded px-1.5 py-0.5 text-right font-mono text-xs text-indigo-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
              
              <div className="flex justify-between items-center pt-2 border-t border-slate-800/40 text-sm">
                <span className="font-bold text-slate-200">GRAND TOTAL:</span>
                <span className="font-bold font-mono text-emerald-400 text-base">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Toggle */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500">Payment Mode</label>
              <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800/60">
                {['Cash', 'Card', 'UPI'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-1 text-[10px] font-bold rounded transition cursor-pointer ${
                      paymentMethod === method
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Checkout Trigger */}
            <button
              type="submit"
              disabled={cart.length === 0 || isSubmitting}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                cart.length === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none border border-slate-850'
                  : 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-emerald-500/10'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating Invoice...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Print Bill & Finalize (₹{grandTotal.toFixed(2)})
                </>
              )}
            </button>
          </form>
        </div>
      </aside>

      {/* Invoice Printer Modal Overlay */}
      {activeInvoice && (
        <InvoicePrinter 
          invoice={activeInvoice} 
          onClose={() => {
            setActiveInvoice(null)
          }} 
        />
      )}
    </div>
  )
}

export default POSDashboard
