"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Cpu, HardDrive, Wifi, Server } from "lucide-react"
import type { Sensor, SensorReading, SensorStatus } from "@/lib/types"

interface SystemHealthProps {
  sensors: Sensor[]
  readings: Map<string, SensorReading>
  statusUpdates: Map<string, SensorStatus>
}

export function SystemHealth({ sensors, readings, statusUpdates }: SystemHealthProps) {
  const onlineCount = sensors.filter(s => {
    const status = statusUpdates.get(s.id) || s.status
    return status === "online"
  }).length
  
  const healthPercentage = sensors.length > 0 ? Math.round((onlineCount / sensors.length) * 100) : 0
  const activeReadings = readings.size
  const dataRate = activeReadings * 2 // Readings per second approximation
  
  const metrics = [
    {
      label: "System Health",
      value: `${healthPercentage}%`,
      progress: healthPercentage,
      icon: Server,
      color: healthPercentage > 80 ? "text-emerald-400" : healthPercentage > 50 ? "text-amber-400" : "text-red-400",
      progressColor: healthPercentage > 80 ? "bg-emerald-500" : healthPercentage > 50 ? "bg-amber-500" : "bg-red-500",
    },
    {
      label: "Network Load",
      value: `${Math.min(95, 45 + activeReadings * 5)}%`,
      progress: Math.min(95, 45 + activeReadings * 5),
      icon: Wifi,
      color: "text-blue-400",
      progressColor: "bg-blue-500",
    },
    {
      label: "Data Rate",
      value: `${dataRate}/s`,
      progress: Math.min(100, dataRate * 10),
      icon: Cpu,
      color: "text-violet-400",
      progressColor: "bg-violet-500",
    },
    {
      label: "Storage",
      value: "2.4 GB",
      progress: 24,
      icon: HardDrive,
      color: "text-teal-400",
      progressColor: "bg-teal-500",
    },
  ]

  return (
    <Card className="glass glass-hover">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Server className="h-4 w-4 text-primary" />
          </div>
          System Health
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <metric.icon className={`h-4 w-4 ${metric.color}`} />
                <span className="text-muted-foreground">{metric.label}</span>
              </div>
              <span className="font-mono font-medium">{metric.value}</span>
            </div>
            <Progress 
              value={metric.progress} 
              className="h-1.5 bg-muted"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
