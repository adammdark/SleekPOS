import React from 'react'
import { Monitor, ShieldAlert, Database, Store, Sun, Moon } from 'lucide-react'

const Navbar = ({ role, setRole, isConnected, lowStockCount, theme, toggleTheme }) => {
  return (
    <header className="sticky top-0 z-40 w-full no-print bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        {/* Brand Logo */}
        <div className="flex items-center gap-2">
          <div className="p-2 bg-linear-to-tr from-indigo-600 to-indigo-500 rounded-lg shadow-lg shadow-indigo-500/20">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-100 flex items-center gap-2">
              SleekPOS
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                v1.0
              </span>
            </h1>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="hidden md:flex items-center gap-6 text-xs text-slate-400">
          {/* MongoDB Status */}
          <div className="flex items-center gap-2">
            <Database className={`h-4 w-4 ${isConnected ? 'text-emerald-500' : 'text-rose-500'}`} />
            <span className="flex items-center gap-1.5">
              Database: 
              <span className={isConnected ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                {isConnected ? 'Connected' : 'Offline'}
              </span>
            </span>
            <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
          </div>

          {/* Low Stock Indicators */}
          {isConnected && lowStockCount > 0 && (
            <div className="flex items-center gap-1.5 bg-amber-950/40 border border-amber-900/50 px-2.5 py-1 rounded-full text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              <span>{lowStockCount} items low in stock</span>
            </div>
          )}
        </div>

        {/* Controls Container: Theme toggle + Persona Switcher */}
        <div className="flex items-center gap-3">
          {/* Light/Dark Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-800/80 bg-slate-950 hover:bg-slate-900/50 text-slate-400 hover:text-slate-100 transition duration-200 cursor-pointer flex items-center justify-center shadow-sm"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400 animate-pulse" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" />
            )}
          </button>

          {/* Persona/Role Switcher Buttons */}
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800/80">
            {/* POS Mode Button */}
            <button
              onClick={() => setRole('pos')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                role === 'pos'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/50'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              POS Terminal
            </button>

            {/* Admin Mode Button */}
            <button
              onClick={() => setRole('admin')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                role === 'admin'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/50'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Admin Console
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
