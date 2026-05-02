"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Area, AreaChart } from "recharts"
import { Activity, Zap } from "lucide-react"
import type { Sensor, SensorReading } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"

interface RealtimeChartProps {
  sensors: Sensor[]
  readings: Map<string, SensorReading>
  selectedSensorIds: string[]
}

interface ChartDataPoint {
  time: string
  timestamp: number
  [key: string]: number | string
}

const MAX_DATA_POINTS = 30

export function RealtimeChart({ sensors, readings, selectedSensorIds }: RealtimeChartProps) {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])

  useEffect(() => {
    if (readings.size === 0) return

    setChartData((prev) => {
      const now = Date.now()
      const newPoint: ChartDataPoint = {
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        timestamp: now,
      }

      selectedSensorIds.forEach((sensorId) => {
        const reading = readings.get(sensorId)
        if (reading) {
          newPoint[sensorId] = reading.value
        }
      })

      const updated = [...prev, newPoint]
      return updated.slice(-MAX_DATA_POINTS)
    })
  }, [readings, selectedSensorIds])

  const selectedSensors = sensors.filter((s) => selectedSensorIds.includes(s.id))

  const chartConfig = selectedSensors.reduce(
    (acc, sensor) => ({
      ...acc,
      [sensor.id]: {
        label: sensor.name,
        color: SENSOR_CONFIG[sensor.type].color,
      },
    }),
    {} as Record<string, { label: string; color: string }>
  )

  return (
    <Card className="glass glass-hover overflow-hidden">
      <CardHeader className="border-b border-border/50 pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Real-Time Data Stream</CardTitle>
              <p className="text-sm text-muted-foreground">Live readings from {selectedSensors.length} sensors</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Streaming
            </Badge>
            <Badge variant="outline" className="gap-1.5 border-border">
              <Zap className="h-3 w-3" />
              {chartData.length} pts
            </Badge>
          </div>
        </div>
        
        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-3">
          {selectedSensors.map((sensor) => (
            <div key={sensor.id} className="flex items-center gap-2 text-sm">
              <div 
                className="h-3 w-3 rounded-full" 
                style={{ backgroundColor: SENSOR_CONFIG[sensor.type].color }}
              />
              <span className="text-muted-foreground">{sensor.name}</span>
            </div>
          ))}
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <ChartContainer config={chartConfig} className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
              <defs>
                {selectedSensors.map((sensor) => (
                  <linearGradient key={`gradient-${sensor.id}`} id={`area-${sensor.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={SENSOR_CONFIG[sensor.type].color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={SENSOR_CONFIG[sensor.type].color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(var(--border))" 
                strokeOpacity={0.5}
                vertical={false}
              />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                width={45}
                tickFormatter={(value) => value.toFixed(0)}
              />
              <ChartTooltip 
                content={<ChartTooltipContent />}
                cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              {selectedSensors.map((sensor) => (
                <Area
                  key={sensor.id}
                  type="monotone"
                  dataKey={sensor.id}
                  name={sensor.name}
                  stroke={SENSOR_CONFIG[sensor.type].color}
                  strokeWidth={2}
                  fill={`url(#area-${sensor.id})`}
                  dot={false}
                  activeDot={{ 
                    r: 5, 
                    strokeWidth: 2, 
                    stroke: 'hsl(var(--background))',
                    fill: SENSOR_CONFIG[sensor.type].color 
                  }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
