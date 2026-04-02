"use client"

// Platform visual components for RADAR, SAIKA, and ALYX

export function RadarVisual() {
  return (
    <div className="relative h-32 border-t border-[#39ff14]/10 overflow-hidden">
      {/* Grid Background */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(57, 255, 20, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(57, 255, 20, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Terminal Content */}
      <div className="relative p-4 font-mono text-[10px] space-y-1.5">
        <div className="flex items-center gap-2 text-[#39ff14]/70">
          <span className="text-[#39ff14]/40">$</span>
          <span>radar scan --all</span>
        </div>
        <div className="text-[#39ff14]/50">
          <span className="text-[#39ff14]/30">[</span>
          <span className="inline-block w-16 h-1 bg-[#39ff14]/40 rounded-full mr-1" />
          <span className="text-[#39ff14]/30">]</span>
          <span className="ml-2">scanning...</span>
        </div>
        <div className="flex items-center gap-2 text-[#39ff14]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#39ff14] animate-pulse" />
          <span>247 endpoints monitored</span>
        </div>
      </div>

      {/* Animated Line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#39ff14]/60 to-transparent" />
    </div>
  )
}

export function SaikaVisual() {
  const bars = [35, 55, 40, 70, 50, 85, 45, 75, 60, 90, 55, 80]
  
  return (
    <div className="relative h-32 border-t border-[#2563eb]/10 overflow-hidden bg-gradient-to-b from-transparent to-[#2563eb]/5">
      {/* Chart */}
      <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center gap-1.5 px-6 pb-4">
        {bars.map((height, i) => (
          <div 
            key={i}
            className="flex-1 max-w-3 rounded-t transition-all duration-300 group-hover:opacity-100"
            style={{ 
              height: `${height}%`,
              backgroundColor: i === bars.length - 3 ? '#2563eb' : 'rgba(37, 99, 235, 0.25)',
              opacity: 0.6 + (i * 0.03)
            }}
          />
        ))}
      </div>

      {/* Label */}
      <div className="absolute bottom-3 right-4 text-[10px] font-medium text-[#2563eb]/60">
        +24% this week
      </div>
    </div>
  )
}

export function AlyxVisual() {
  return (
    <div className="relative h-32 border-t border-[#da7756]/10 overflow-hidden">
      {/* Chat UI */}
      <div className="p-4 space-y-2">
        <div className="flex justify-end">
          <div className="bg-[#da7756] text-white text-[10px] px-3 py-1.5 rounded-2xl rounded-br-md max-w-[65%]">
            Analyze recent alerts
          </div>
        </div>
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-[#da7756]/20 flex items-center justify-center flex-shrink-0">
            <span className="text-[8px] text-[#da7756] font-medium">A</span>
          </div>
          <div className="bg-white text-stone-600 text-[10px] px-3 py-1.5 rounded-2xl rounded-bl-md shadow-sm border border-stone-100">
            Found 12 alerts. 3 critical.
          </div>
        </div>
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-[#da7756]/20 flex items-center justify-center flex-shrink-0">
            <span className="text-[8px] text-[#da7756] font-medium">A</span>
          </div>
          <div className="flex items-center gap-0.5 px-2 py-1.5">
            <div className="w-1 h-1 rounded-full bg-[#da7756] animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-1 rounded-full bg-[#da7756] animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-1 rounded-full bg-[#da7756] animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
