"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Bell, CheckCircle2, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface Alert {
  sensorId: string
  message: string
  timestamp: Date
}

interface AlertsPanelProps {
  alerts: Alert[]
}

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  const recentAlerts = alerts.slice(0, 10)

  return (
    <Card className="glass glass-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10">
              <Bell className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <CardTitle className="text-base">Alerts</CardTitle>
              <p className="text-xs text-muted-foreground">Threshold notifications</p>
            </div>
          </div>
          {alerts.length > 0 && (
            <Badge className="bg-amber-500 text-white hover:bg-amber-600">
              {alerts.length > 99 ? "99+" : alerts.length}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[220px] pr-4">
          {alerts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-foreground">All Clear</p>
                <p className="text-sm text-muted-foreground">No active alerts</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {recentAlerts.map((alert, index) => (
                <div
                  key={`${alert.sensorId}-${index}`}
                  className={cn(
                    "group relative overflow-hidden rounded-lg border border-border/50 bg-muted/30 p-3 transition-all hover:bg-muted/50",
                    index === 0 && "border-amber-500/30 bg-amber-500/5"
                  )}
                >
                  {/* New indicator for latest alert */}
                  {index === 0 && (
                    <div className="absolute left-0 top-0 h-full w-0.5 bg-amber-500" />
                  )}
                  
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      index === 0 ? "bg-amber-500/20" : "bg-muted"
                    )}>
                      <AlertTriangle className={cn(
                        "h-3.5 w-3.5",
                        index === 0 ? "text-amber-400" : "text-muted-foreground"
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-tight text-foreground">
                        {alert.message}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
