"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Download, 
  RefreshCw, 
  Bell, 
  Filter,
  Maximize2,
  Share2
} from "lucide-react"
import type { Sensor } from "@/lib/types"

interface QuickActionsProps {
  sensors: Sensor[]
}

export function QuickActions({ sensors }: QuickActionsProps) {
  const actions = [
    { icon: RefreshCw, label: "Refresh Data", onClick: () => window.location.reload() },
    { icon: Download, label: "Export CSV", onClick: () => {} },
    { icon: Bell, label: "Alert Rules", onClick: () => {} },
    { icon: Filter, label: "Filter View", onClick: () => {} },
    { icon: Maximize2, label: "Full Screen", onClick: () => document.documentElement.requestFullscreen?.() },
    { icon: Share2, label: "Share", onClick: () => {} },
  ]

  return (
    <Card className="glass border-border/30">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 items-center rounded-lg bg-primary/10 px-4 text-sm font-medium text-primary">
            <span className="mr-2 font-mono text-lg">{sensors.length}</span>
            <span className="text-primary/80">Sensors Active</span>
          </div>
          <div className="hidden h-6 w-px bg-border md:block" />
          <div className="hidden text-sm text-muted-foreground md:block">
            Monitoring <span className="font-medium text-foreground">5 zones</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant="ghost"
              size="sm"
              onClick={action.onClick}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <action.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
