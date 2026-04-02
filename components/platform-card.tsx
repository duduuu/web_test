"use client"

import { ArrowUpRight } from "lucide-react"

interface PlatformCardProps {
  name: string
  description: string
  icon: React.ReactNode
  color: "radar" | "saika" | "alyx"
  href: string
  features?: string[]
  visual?: React.ReactNode
}

const colorStyles = {
  radar: {
    container: "bg-[#0a0d0a] hover:bg-[#0d100d]",
    border: "border-[#1a2e1a] hover:border-[#39ff14]/40",
    title: "text-[#39ff14]",
    text: "text-zinc-400",
    icon: "bg-[#39ff14]/10 text-[#39ff14] border-[#39ff14]/20",
    feature: "text-[#39ff14]/60",
    arrow: "text-[#39ff14]",
    glow: "hover:shadow-[0_0_60px_-15px_rgba(57,255,20,0.3)]",
  },
  saika: {
    container: "bg-[#f8faff] hover:bg-white",
    border: "border-[#e0e7ff] hover:border-[#2563eb]/40",
    title: "text-[#2563eb]",
    text: "text-slate-500",
    icon: "bg-[#2563eb]/10 text-[#2563eb] border-[#2563eb]/20",
    feature: "text-[#2563eb]/60",
    arrow: "text-[#2563eb]",
    glow: "hover:shadow-[0_0_60px_-15px_rgba(37,99,235,0.25)]",
  },
  alyx: {
    container: "bg-[#faf7f5] hover:bg-[#fcfaf8]",
    border: "border-[#f0e6df] hover:border-[#da7756]/40",
    title: "text-[#da7756]",
    text: "text-stone-500",
    icon: "bg-[#da7756]/10 text-[#da7756] border-[#da7756]/20",
    feature: "text-[#da7756]/60",
    arrow: "text-[#da7756]",
    glow: "hover:shadow-[0_0_60px_-15px_rgba(218,119,86,0.25)]",
  },
}

export function PlatformCard({ name, description, icon, color, href, features = [], visual }: PlatformCardProps) {
  const s = colorStyles[color]

  return (
    <a
      href={href}
      className={`
        group relative flex flex-col rounded-2xl border overflow-hidden
        transition-all duration-300 ease-out
        ${s.container} ${s.border} ${s.glow}
      `}
    >
      {/* Main Content */}
      <div className="p-6 flex-1">
        {/* Header Row */}
        <div className="flex items-start justify-between mb-4">
          <div className={`flex items-center justify-center w-10 h-10 rounded-xl border ${s.icon}`}>
            {icon}
          </div>
          <ArrowUpRight className={`w-5 h-5 ${s.arrow} opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-y-1 translate-x-1 group-hover:translate-y-0 group-hover:translate-x-0`} />
        </div>

        {/* Title & Description */}
        <h3 className={`text-lg font-semibold mb-2 ${s.title}`}>{name}</h3>
        <p className={`text-sm leading-relaxed ${s.text}`}>{description}</p>

        {/* Features */}
        {features.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {features.map((feature, i) => (
              <span key={i} className={`text-xs px-2 py-1 rounded-md ${s.feature} bg-current/5`}>
                {feature}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Visual */}
      {visual && (
        <div className="mt-auto">
          {visual}
        </div>
      )}
    </a>
  )
}
