"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts"
import { BarChart3, TrendingUp, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react"
import type { Sensor, ChartDataPoint } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"

interface HistoryChartProps {
  sensors: Sensor[]
  selectedSensorIds: string[]
}

type TimeRange = "1h" | "6h" | "24h" | "7d"

const TIME_RANGES: { value: TimeRange; label: string; hours: number }[] = [
  { value: "1h", label: "1H", hours: 1 },
  { value: "6h", label: "6H", hours: 6 },
  { value: "24h", label: "24H", hours: 24 },
  { value: "7d", label: "7D", hours: 168 },
]

export function HistoryChart({ sensors, selectedSensorIds }: HistoryChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("24h")
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [stats, setStats] = useState<{ avg: number; max: number; min: number; trend: number }>({ avg: 0, max: 0, min: 0, trend: 0 })

  useEffect(() => {
    async function fetchHistory() {
      if (selectedSensorIds.length === 0) return

      setIsLoading(true)
      try {
        const hours = TIME_RANGES.find((t) => t.value === timeRange)?.hours || 24
        const response = await fetch(
          `/api/history?sensorIds=${selectedSensorIds.join(",")}&hours=${hours}&bucket=${Math.max(5, Math.floor(hours * 2))}`
        )
        const result = await response.json()

        if (result.success) {
          const formattedData = result.data.map((point: ChartDataPoint) => ({
            ...point,
            time: new Date(point.timestamp).toLocaleString(undefined, {
              hour: "numeric",
              minute: "2-digit",
              month: timeRange === "7d" ? "short" : undefined,
              day: timeRange === "7d" ? "numeric" : undefined,
            }),
          }))
          setChartData(formattedData)
          
          // Calculate stats
          if (formattedData.length > 0 && selectedSensorIds[0]) {
            const values = formattedData.map((d: ChartDataPoint) => d[selectedSensorIds[0]] as number).filter(Boolean)
            if (values.length > 0) {
              const avg = values.reduce((a: number, b: number) => a + b, 0) / values.length
              const max = Math.max(...values)
              const min = Math.min(...values)
              const trend = values.length > 1 ? ((values[values.length - 1] - values[0]) / values[0]) * 100 : 0
              setStats({ avg, max, min, trend })
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch history:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchHistory()
  }, [selectedSensorIds, timeRange])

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
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
              <BarChart3 className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-lg">Historical Analytics</CardTitle>
              <p className="text-sm text-muted-foreground">Sensor data trends and patterns</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Stats badges */}
            <div className="hidden items-center gap-3 lg:flex">
              <Badge variant="outline" className="gap-1.5 border-border bg-muted/50">
                <TrendingUp className="h-3 w-3" />
                Avg: {stats.avg.toFixed(1)}
              </Badge>
              <Badge variant="outline" className="gap-1.5 border-border bg-muted/50">
                Max: {stats.max.toFixed(1)}
              </Badge>
              <Badge variant="outline" className="gap-1.5 border-border bg-muted/50">
                Min: {stats.min.toFixed(1)}
              </Badge>
            </div>
            
            {/* Time range selector */}
            <div className="flex rounded-lg bg-muted/50 p-1">
              {TIME_RANGES.map((range) => (
                <Button
                  key={range.value}
                  variant="ghost"
                  size="sm"
                  onClick={() => setTimeRange(range.value)}
                  className={`px-3 ${
                    timeRange === range.value 
                      ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" 
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {range.label}
                </Button>
              ))}
            </div>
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
        {/* Trend indicator */}
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {TIME_RANGES.find(t => t.value === timeRange)?.label} trend:
          </span>
          <span className={`flex items-center gap-1 text-sm font-medium ${stats.trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {stats.trend >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
            {Math.abs(stats.trend).toFixed(1)}%
          </span>
        </div>
        
        {isLoading ? (
          <div className="flex h-[320px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
              <span className="text-sm text-muted-foreground">Loading historical data...</span>
            </div>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                <defs>
                  {selectedSensors.map((sensor) => (
                    <linearGradient key={sensor.id} id={`history-gradient-${sensor.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={SENSOR_CONFIG[sensor.type].color} stopOpacity={0.4} />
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
                    fill={`url(#history-gradient-${sensor.id})`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
