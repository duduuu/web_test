import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { PlatformCard } from "@/components/platform-card"
import { RadarVisual, SaikaVisual, AlyxVisual } from "@/components/platform-visuals"
import { Radar, BarChart3, Sparkles, Activity, Clock, Zap } from "lucide-react"

const platforms = [
  {
    name: "RADAR",
    description: "Real-time threat detection and endpoint monitoring across your entire infrastructure.",
    icon: <Radar className="w-5 h-5" />,
    color: "radar" as const,
    href: "#radar",
    features: ["Endpoint Monitoring", "Threat Detection", "Alert Management"],
    visual: <RadarVisual />,
  },
  {
    name: "SAIKA",
    description: "Security analytics platform for pattern visualization and actionable insights.",
    icon: <BarChart3 className="w-5 h-5" />,
    color: "saika" as const,
    href: "#saika",
    features: ["Pattern Analysis", "Trend Reports", "ML Insights"],
    visual: <SaikaVisual />,
  },
  {
    name: "ALYX",
    description: "AI-powered assistant for automated incident response and investigation.",
    icon: <Sparkles className="w-5 h-5" />,
    color: "alyx" as const,
    href: "#alyx",
    features: ["Auto Response", "Investigation", "Report Gen"],
    visual: <AlyxVisual />,
  },
]

const stats = [
  { icon: <Activity className="w-4 h-4" />, value: "24/7", label: "Monitoring" },
  { icon: <Zap className="w-4 h-4" />, value: "99.9%", label: "Uptime" },
  { icon: <Clock className="w-4 h-4" />, value: "<1s", label: "Response" },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        
        {/* Platforms Grid */}
        <section className="px-6 pb-16">
          <div className="mx-auto max-w-6xl">
            <div className="grid md:grid-cols-3 gap-4">
              {platforms.map((platform) => (
                <PlatformCard key={platform.name} {...platform} />
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="px-6 py-8 border-t border-border/50">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-muted-foreground">{stat.icon}</div>
                  <div>
                    <p className="text-lg font-semibold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="px-6 py-6 border-t border-border/50">
          <div className="mx-auto max-w-6xl flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Detection Engineering Team
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Docs
              </a>
              <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Status
              </a>
              <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Support
              </a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
