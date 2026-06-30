
export const SalesTrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-xs">
        No sales trend data available
      </div>
    )
  }

  // Chart layout dimensions
  const width = 600
  const height = 220
  const paddingLeft = 45
  const paddingRight = 20
  const paddingTop = 20
  const paddingBottom = 30

  const chartWidth = width - paddingLeft - paddingRight
  const chartHeight = height - paddingTop - paddingBottom

  // Find max value for scaling
  const maxRevenue = Math.max(...data.map(d => d.revenue), 100) // Default scale of at least 100
  const scaleY = (val) => chartHeight - (val / maxRevenue) * chartHeight + paddingTop
  const scaleX = (idx) => paddingLeft + (idx / (data.length - 1)) * chartWidth

  // Generate SVG path for line and area fill
  const points = data.map((d, i) => ({ x: scaleX(i), y: scaleY(d.revenue) }))
  
  // Line path definition
  let linePath = ''
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
  }

  // Area path definition (extends down to the bottom baseline)
  const areaPath = linePath 
    ? `${linePath} L ${scaleX(data.length - 1)} ${height - paddingBottom} L ${scaleX(0)} ${height - paddingBottom} Z`
    : ''

  // Tick markers on Y axis (4 grids)
  const yTicks = [0, maxRevenue * 0.33, maxRevenue * 0.66, maxRevenue]

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[500px] h-auto overflow-visible select-none">
        <defs>
          {/* Gradient for area fill */}
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {yTicks.map((tick, i) => (
          <g key={i} className="opacity-20">
            <line 
              x1={paddingLeft} 
              y1={scaleY(tick)} 
              x2={width - paddingRight} 
              y2={scaleY(tick)} 
              stroke="#94a3b8" 
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text 
              x={paddingLeft - 10} 
              y={scaleY(tick) + 4} 
              textAnchor="end" 
              fill="#94a3b8" 
              className="text-[10px] font-medium font-mono"
            >
              ₹{Math.round(tick)}
            </text>
          </g>
        ))}

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill="url(#chartGradient)" />}

        {/* Line stroke */}
        {linePath && (
          <path 
            d={linePath} 
            fill="none" 
            stroke="#6366f1" 
            strokeWidth="3" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
        )}

        {/* Interactive Dots */}
        {points.map((pt, i) => (
          <g key={i} className="group cursor-pointer">
            <circle 
              cx={pt.x} 
              cy={pt.y} 
              r="5" 
              fill="#ffffff" 
              stroke="#4f46e5" 
              strokeWidth="2.5" 
              className="transition-all duration-200 hover:r-7"
            />
            
            {/* Tooltip on hover */}
            <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
              <rect 
                x={pt.x - 45} 
                y={pt.y - 35} 
                width="90" 
                height="22" 
                rx="4" 
                fill="#1e1b4b" 
                stroke="#6366f1" 
                strokeWidth="1"
              />
              <text 
                x={pt.x} 
                y={pt.y - 20} 
                fill="#e0e7ff" 
                textAnchor="middle" 
                className="text-[9px] font-bold font-mono"
              >
                ₹{data[i].revenue.toFixed(2)}
              </text>
            </g>
          </g>
        ))}

        {/* X Axis Labels */}
        {data.map((d, i) => (
          <text 
            key={i} 
            x={scaleX(i)} 
            y={height - 10} 
            textAnchor="middle" 
            fill="#64748b" 
            className="text-[9px] font-medium"
          >
            {d.date}
          </text>
        ))}
      </svg>
    </div>
  )
}

export const TopProductsChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-xs">
        No sales records yet
      </div>
    )
  }

  // Find max quantity sold to scale bars relatively
  const maxSold = Math.max(...data.map(p => p.quantitySold), 1)

  return (
    <div className="space-y-4">
      {data.map((item, idx) => {
        const percentage = (item.quantitySold / maxSold) * 100
        return (
          <div key={idx} className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                {item.name}
              </span>
              <span className="font-mono text-slate-400">
                <span className="text-slate-100 font-bold">{item.quantitySold}</span> sold 
                <span className="text-slate-500"> (₹{item.revenueGenerated.toFixed(2)})</span>
              </span>
            </div>
            
            {/* Bar Track */}
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/40">
              {/* Bar Fill */}
              <div 
                className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
