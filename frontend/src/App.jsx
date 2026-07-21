import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar.jsx'
import POSDashboard from './pages/POSDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

const API_BASE_URL = import.meta.env.VITE_SERVER_URL || ''

const App = () => {
  const [role, setRole] = useState('pos') // 'pos' or 'admin'
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [toast, setToast] = useState({ message: '', type: null })
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark'
  })

  // Synchronize theme selector with DOM html element
  useEffect(() => {
    const root = window.document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  // Show temporary toast alerts
  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast({ message: '', type: null })
    }, 4000)
  }

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`)
      if (res.ok) {
        const data = await res.json()
        setProducts(data)
        setIsConnected(true)
      } else {
        setIsConnected(false)
      }
    } catch (err) {
      console.error('Error fetching products:', err)
      setIsConnected(false)
    }
  }

  // Fetch all sales invoices
  const fetchSales = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sales`)
      if (res.ok) {
        const data = await res.json()
        setSales(data)
      }
    } catch (err) {
      console.error('Error fetching sales history:', err)
    }
  }

  // Fetch dashboard aggregates
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sales/stats`)
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  // Initial load
  useEffect(() => {
    const initData = async () => {
      setLoading(true)
      await fetchProducts()
      await fetchSales()
      await fetchStats()
      setLoading(false)
    }
    initData()
  }, [])

  // Check connection status periodically (every 10s)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchProducts()
      if (role === 'admin') {
        fetchStats()
      }
    }, 15000)
    return () => clearInterval(interval)
  }, [role])

  // Triggered after a successful sale to sync stock and statistics
  const handleSaleCompleted = () => {
    fetchProducts()
    fetchSales()
    fetchStats()
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 pb-8">
      {/* Toast Alert */}
      {toast.message && (
        <div className="fixed top-5 right-5 z-50 animate-bounce">
          <div className={`px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 border-l-4 ${
            toast.type === 'error' 
              ? 'bg-[#1a0a0a] border-rose-500 text-rose-300 shadow-rose-900/40' 
              : toast.type === 'warning'
              ? 'bg-[#1a1200] border-amber-500 text-amber-300 shadow-amber-900/40'
              : 'bg-[#041a0e] border-emerald-500 text-emerald-300 shadow-emerald-900/40'
          } shadow-2xl`}>
            <span className={`h-2.5 w-2.5 rounded-full animate-ping shrink-0 ${
              toast.type === 'error' ? 'bg-rose-400' : toast.type === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'
            }`}></span>
            <p className="font-semibold text-sm">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Shared Header Navigation */}
      <Navbar 
        role={role} 
        setRole={setRole} 
        isConnected={isConnected} 
        lowStockCount={stats?.summary?.lowStockCount || 0} 
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Main Pages Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-sm animate-pulse">Syncing inventory database...</p>
          </div>
        ) : (
          <div className="transition-all duration-300">
            {role === 'pos' ? (
              <POSDashboard 
                products={products} 
                onSaleCompleted={handleSaleCompleted} 
                showToast={showToast} 
              />
            ) : (
              <AdminDashboard 
                products={products} 
                sales={sales}
                stats={stats}
                onProductsUpdated={handleSaleCompleted} 
                showToast={showToast} 
              />
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
