"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts"
import type { Sensor, ChartDataPoint } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"

interface HistoryChartProps {
  sensors: Sensor[]
  selectedSensorIds: string[]
}

type TimeRange = "1h" | "6h" | "24h" | "7d"

const TIME_RANGES: { value: TimeRange; label: string; hours: number }[] = [
  { value: "1h", label: "1 Hour", hours: 1 },
  { value: "6h", label: "6 Hours", hours: 6 },
  { value: "24h", label: "24 Hours", hours: 24 },
  { value: "7d", label: "7 Days", hours: 168 },
]

export function HistoryChart({ sensors, selectedSensorIds }: HistoryChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("24h")
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])
  const [isLoading, setIsLoading] = useState(false)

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
    <Card className="bg-card">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Historical Analysis</CardTitle>
            <CardDescription>Sensor data trends over time</CardDescription>
          </div>
          <div className="flex gap-1">
            {TIME_RANGES.map((range) => (
              <Button
                key={range.value}
                variant={timeRange === range.value ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeRange(range.value)}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex h-[300px] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  {selectedSensors.map((sensor) => (
                    <linearGradient key={sensor.id} id={`gradient-${sensor.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SENSOR_CONFIG[sensor.type].color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={SENSOR_CONFIG[sensor.type].color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  className="fill-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  className="fill-muted-foreground"
                  width={50}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                {selectedSensors.map((sensor) => (
                  <Area
                    key={sensor.id}
                    type="monotone"
                    dataKey={sensor.id}
                    name={sensor.name}
                    stroke={SENSOR_CONFIG[sensor.type].color}
                    strokeWidth={2}
                    fill={`url(#gradient-${sensor.id})`}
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
