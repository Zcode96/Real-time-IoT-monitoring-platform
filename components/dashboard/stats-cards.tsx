"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Activity, AlertTriangle, CheckCircle, Radio, XCircle, TrendingUp } from "lucide-react"
import type { DashboardStats } from "@/lib/types"

interface StatsCardsProps {
  stats: DashboardStats | null
  isConnected: boolean
}

export function StatsCards({ stats, isConnected }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Sensors",
      value: stats?.totalSensors ?? 0,
      icon: Radio,
      trend: "+2 this week",
      trendUp: true,
      gradient: "from-violet-500/20 to-violet-500/5",
      iconBg: "bg-violet-500/20",
      iconColor: "text-violet-400",
      glowClass: "hover:shadow-violet-500/10",
    },
    {
      title: "Online",
      value: stats?.onlineSensors ?? 0,
      icon: CheckCircle,
      trend: "98.5% uptime",
      trendUp: true,
      gradient: "from-emerald-500/20 to-emerald-500/5",
      iconBg: "bg-emerald-500/20",
      iconColor: "text-emerald-400",
      glowClass: "hover:shadow-emerald-500/10",
    },
    {
      title: "Offline",
      value: stats?.offlineSensors ?? 0,
      icon: XCircle,
      trend: "-1 from yesterday",
      trendUp: false,
      gradient: "from-red-500/20 to-red-500/5",
      iconBg: "bg-red-500/20",
      iconColor: "text-red-400",
      glowClass: "hover:shadow-red-500/10",
    },
    {
      title: "Warnings",
      value: stats?.warningSensors ?? 0,
      icon: AlertTriangle,
      trend: "2 need attention",
      trendUp: false,
      gradient: "from-amber-500/20 to-amber-500/5",
      iconBg: "bg-amber-500/20",
      iconColor: "text-amber-400",
      glowClass: "hover:shadow-amber-500/10",
    },
    {
      title: "Readings (24h)",
      value: stats?.readingsLast24h ?? 0,
      icon: Activity,
      trend: "+12% from avg",
      trendUp: true,
      gradient: "from-blue-500/20 to-blue-500/5",
      iconBg: "bg-blue-500/20",
      iconColor: "text-blue-400",
      glowClass: "hover:shadow-blue-500/10",
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <Card 
          key={card.title} 
          className={`glass glass-hover overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${card.glowClass}`}
        >
          <CardContent className="p-0">
            {/* Gradient background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-50`} />
            
            <div className="relative p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.title}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold tabular-nums tracking-tight">
                      {typeof card.value === "number" ? card.value.toLocaleString() : card.value}
                    </span>
                    {card.title === "Total Sensors" && (
                      <span
                        className={`flex items-center gap-1 text-xs font-medium ${
                          isConnected ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        <span className={`relative flex h-2 w-2`}>
                          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected ? "bg-emerald-400 animate-ping" : "bg-red-400"}`} />
                          <span className={`relative inline-flex h-2 w-2 rounded-full ${isConnected ? "bg-emerald-400" : "bg-red-400"}`} />
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {card.trendUp ? (
                      <TrendingUp className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <TrendingUp className="h-3 w-3 rotate-180 text-red-400" />
                    )}
                    <span className="text-muted-foreground">{card.trend}</span>
                  </div>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg}`}>
                  <card.icon className={`h-6 w-6 ${card.iconColor}`} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
