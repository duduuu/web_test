"use client"

import { Shield } from "lucide-react"

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-6 h-12 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-foreground">
            <Shield className="w-3.5 h-3.5 text-background" />
          </div>
          <span className="text-sm font-medium text-foreground">
            Detection Engineering
          </span>
        </div>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <a href="#platforms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Platforms
          </a>
          <a href="#docs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Docs
          </a>
          <a href="#status" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Status
          </a>
        </nav>

        {/* Right */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs">Online</span>
          </div>
        </div>
      </div>
    </header>
  )
}
