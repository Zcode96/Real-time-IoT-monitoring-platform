"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Thermometer, Droplets, Gauge, Activity, Sun, MapPin, Zap } from "lucide-react"
import type { Sensor, SensorReading, SensorStatus, SensorType } from "@/lib/types"
import { cn } from "@/lib/utils"

const SENSOR_ICONS: Record<SensorType, React.ElementType> = {
  temperature: Thermometer,
  humidity: Droplets,
  pressure: Gauge,
  motion: Activity,
  light: Sun,
}

const SENSOR_STYLES: Record<SensorType, { color: string; bg: string; glow: string }> = {
  temperature: { 
    color: "text-orange-400", 
    bg: "bg-orange-500/10", 
    glow: "shadow-orange-500/20" 
  },
  humidity: { 
    color: "text-blue-400", 
    bg: "bg-blue-500/10", 
    glow: "shadow-blue-500/20" 
  },
  pressure: { 
    color: "text-violet-400", 
    bg: "bg-violet-500/10", 
    glow: "shadow-violet-500/20" 
  },
  motion: { 
    color: "text-emerald-400", 
    bg: "bg-emerald-500/10", 
    glow: "shadow-emerald-500/20" 
  },
  light: { 
    color: "text-yellow-400", 
    bg: "bg-yellow-500/10", 
    glow: "shadow-yellow-500/20" 
  },
}

const STATUS_STYLES: Record<SensorStatus, { dot: string; label: string; bg: string }> = {
  online: { dot: "bg-emerald-400", label: "Online", bg: "bg-emerald-500/10" },
  offline: { dot: "bg-red-400", label: "Offline", bg: "bg-red-500/10" },
  warning: { dot: "bg-amber-400", label: "Warning", bg: "bg-amber-500/10" },
  error: { dot: "bg-red-400", label: "Error", bg: "bg-red-500/10" },
}

interface SensorCardProps {
  sensor: Sensor
  reading?: SensorReading
  liveStatus?: SensorStatus
}

export function SensorCard({ sensor, reading, liveStatus }: SensorCardProps) {
  const Icon = SENSOR_ICONS[sensor.type]
  const styles = SENSOR_STYLES[sensor.type]
  const status = liveStatus || sensor.status
  const statusStyle = STATUS_STYLES[status]

  const isOutOfRange =
    reading &&
    ((sensor.maxThreshold && reading.value > sensor.maxThreshold) ||
      (sensor.minThreshold && reading.value < sensor.minThreshold))

  // Calculate percentage for visual indicator
  const getPercentage = () => {
    if (!reading || !sensor.maxThreshold || !sensor.minThreshold) return 50
    const range = sensor.maxThreshold - sensor.minThreshold
    const value = reading.value - sensor.minThreshold
    return Math.min(100, Math.max(0, (value / range) * 100))
  }

  return (
    <Card 
      className={cn(
        "glass glass-hover group relative overflow-hidden transition-all duration-300 hover:scale-[1.02]",
        isOutOfRange && "ring-1 ring-amber-500/50 glow-warning",
        status === "online" && "hover:shadow-lg"
      )}
    >
      {/* Status indicator line */}
      <div className={cn("absolute left-0 top-0 h-full w-1", statusStyle.dot)} />
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110", styles.bg)}>
              <Icon className={cn("h-5 w-5", styles.color)} />
            </div>
            <div>
              <h3 className="font-medium leading-tight">{sensor.name}</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {sensor.location}
              </div>
            </div>
          </div>
          
          <div className={cn("flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium", statusStyle.bg)}>
            <span className="relative flex h-2 w-2">
              {status === "online" && (
                <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", statusStyle.dot)} />
              )}
              <span className={cn("relative inline-flex h-2 w-2 rounded-full", statusStyle.dot)} />
            </span>
            <span className="text-foreground/80">{statusStyle.label}</span>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className={cn(
                "text-4xl font-bold tabular-nums tracking-tight",
                isOutOfRange && "text-amber-400"
              )}>
                {reading ? reading.value.toFixed(1) : "--"}
              </span>
              <span className="text-lg text-muted-foreground">{sensor.unit}</span>
            </div>
            {reading && (
              <Zap className={cn("h-4 w-4 animate-pulse", styles.color)} />
            )}
          </div>
          
          {/* Value range indicator */}
          {sensor.maxThreshold && sensor.minThreshold && (
            <div className="mt-3">
              <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                <span>{sensor.minThreshold}{sensor.unit}</span>
                <span>{sensor.maxThreshold}{sensor.unit}</span>
              </div>
              <div className="relative h-1.5 overflow-hidden rounded-full bg-muted">
                <div 
                  className={cn(
                    "absolute left-0 top-0 h-full rounded-full transition-all duration-500",
                    isOutOfRange ? "bg-amber-500" : "bg-primary"
                  )}
                  style={{ width: `${getPercentage()}%` }}
                />
                {/* Current value marker */}
                <div 
                  className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-foreground"
                  style={{ left: `${getPercentage()}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {reading && (
          <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
            <span>Last update</span>
            <span className="font-mono">{new Date(reading.timestamp).toLocaleTimeString()}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
