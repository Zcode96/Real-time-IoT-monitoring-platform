"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Thermometer, Droplets, Gauge, Activity, Sun, MapPin } from "lucide-react"
import type { Sensor, SensorReading, SensorStatus, SensorType } from "@/lib/types"
import { cn } from "@/lib/utils"

const SENSOR_ICONS: Record<SensorType, React.ElementType> = {
  temperature: Thermometer,
  humidity: Droplets,
  pressure: Gauge,
  motion: Activity,
  light: Sun,
}

const SENSOR_COLORS: Record<SensorType, string> = {
  temperature: "text-orange-500",
  humidity: "text-blue-500",
  pressure: "text-violet-500",
  motion: "text-emerald-500",
  light: "text-yellow-500",
}

const STATUS_VARIANTS: Record<SensorStatus, { variant: "default" | "secondary" | "destructive" | "outline"; className: string }> = {
  online: { variant: "default", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  offline: { variant: "destructive", className: "bg-red-500/10 text-red-500 border-red-500/20" },
  warning: { variant: "secondary", className: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
  error: { variant: "destructive", className: "bg-red-500/10 text-red-500 border-red-500/20" },
}

interface SensorCardProps {
  sensor: Sensor
  reading?: SensorReading
  liveStatus?: SensorStatus
}

export function SensorCard({ sensor, reading, liveStatus }: SensorCardProps) {
  const Icon = SENSOR_ICONS[sensor.type]
  const colorClass = SENSOR_COLORS[sensor.type]
  const status = liveStatus || sensor.status
  const statusConfig = STATUS_VARIANTS[status]

  const isOutOfRange =
    reading &&
    ((sensor.maxThreshold && reading.value > sensor.maxThreshold) ||
      (sensor.minThreshold && reading.value < sensor.minThreshold))

  return (
    <Card className={cn("bg-card transition-all hover:shadow-lg", isOutOfRange && "ring-2 ring-amber-500/50")}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <div className={cn("p-2 rounded-lg bg-muted", colorClass)}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-medium">{sensor.name}</CardTitle>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {sensor.location}
            </div>
          </div>
        </div>
        <Badge variant={statusConfig.variant} className={statusConfig.className}>
          {status}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between">
          <div>
            <span className={cn("text-3xl font-bold tabular-nums", isOutOfRange && "text-amber-500")}>
              {reading ? reading.value.toFixed(1) : "-"}
            </span>
            <span className="ml-1 text-sm text-muted-foreground">{sensor.unit}</span>
          </div>
          {sensor.maxThreshold && sensor.minThreshold && (
            <div className="text-right text-xs text-muted-foreground">
              <div>Min: {sensor.minThreshold}{sensor.unit}</div>
              <div>Max: {sensor.maxThreshold}{sensor.unit}</div>
            </div>
          )}
        </div>
        {reading && (
          <div className="mt-2 text-xs text-muted-foreground">
            Updated: {new Date(reading.timestamp).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
