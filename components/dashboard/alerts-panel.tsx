"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AlertTriangle, Bell } from "lucide-react"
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
  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Alerts
            </CardTitle>
            <CardDescription>Real-time threshold alerts</CardDescription>
          </div>
          {alerts.length > 0 && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-medium text-white">
              {alerts.length > 99 ? "99+" : alerts.length}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] pr-4">
          {alerts.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No alerts at this time
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <div
                  key={`${alert.sensorId}-${index}`}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border p-3 transition-colors",
                    index === 0 && "border-amber-500/50 bg-amber-500/5"
                  )}
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">{alert.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </p>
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
