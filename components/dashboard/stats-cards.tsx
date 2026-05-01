"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, AlertTriangle, CheckCircle, Radio, XCircle } from "lucide-react"
import type { DashboardStats } from "@/lib/types"

interface StatsCardsProps {
  stats: DashboardStats | null
  isConnected: boolean
}

export function StatsCards({ stats, isConnected }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Sensors",
      value: stats?.totalSensors ?? "-",
      icon: Radio,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Online",
      value: stats?.onlineSensors ?? "-",
      icon: CheckCircle,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: "Offline",
      value: stats?.offlineSensors ?? "-",
      icon: XCircle,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      title: "Warnings",
      value: stats?.warningSensors ?? "-",
      icon: AlertTriangle,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      title: "Readings (24h)",
      value: stats?.readingsLast24h?.toLocaleString() ?? "-",
      icon: Activity,
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.title} className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${card.bgColor}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{card.value}</span>
              {card.title === "Total Sensors" && (
                <span
                  className={`flex items-center gap-1 text-xs ${
                    isConnected ? "text-emerald-500" : "text-red-500"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                    }`}
                  />
                  {isConnected ? "Live" : "Disconnected"}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
