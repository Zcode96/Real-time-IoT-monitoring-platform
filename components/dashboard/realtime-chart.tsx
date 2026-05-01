"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from "recharts"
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
        time: new Date().toLocaleTimeString(),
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
    <Card className="bg-card">
      <CardHeader>
        <CardTitle>Real-Time Sensor Data</CardTitle>
        <CardDescription>Live readings from selected sensors (last 30 data points)</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 12 }}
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
                <Line
                  key={sensor.id}
                  type="monotone"
                  dataKey={sensor.id}
                  name={sensor.name}
                  stroke={SENSOR_CONFIG[sensor.type].color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
