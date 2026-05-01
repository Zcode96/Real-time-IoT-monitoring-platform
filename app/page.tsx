"use client"

import { useState, useEffect } from "react"
import { useSSE } from "@/hooks/use-sse"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { SensorCard } from "@/components/dashboard/sensor-card"
import { RealtimeChart } from "@/components/dashboard/realtime-chart"
import { HistoryChart } from "@/components/dashboard/history-chart"
import { ReadingsTable } from "@/components/dashboard/readings-table"
import { AlertsPanel } from "@/components/dashboard/alerts-panel"
import { SensorSelector } from "@/components/dashboard/sensor-selector"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity, BarChart3, Table2, Radio } from "lucide-react"
import type { Sensor, DashboardStats } from "@/lib/types"

export default function Dashboard() {
  const [sensors, setSensors] = useState<Sensor[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [selectedSensorIds, setSelectedSensorIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const { isConnected, readings, alerts, statusUpdates } = useSSE()

  // Fetch sensors and stats on mount
  useEffect(() => {
    async function fetchData() {
      try {
        const [sensorsRes, statsRes] = await Promise.all([
          fetch("/api/sensors"),
          fetch("/api/stats"),
        ])

        const sensorsData = await sensorsRes.json()
        const statsData = await statsRes.json()

        if (sensorsData.success) {
          setSensors(sensorsData.data)
          // Select first 3 sensors by default
          setSelectedSensorIds(sensorsData.data.slice(0, 3).map((s: Sensor) => s.id))
        }

        if (statsData.success) {
          setStats(statsData.data)
        }
      } catch (error) {
        console.error("Failed to fetch data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Update sensor status from SSE
  const getSensorWithLiveStatus = (sensor: Sensor) => {
    const liveStatus = statusUpdates.get(sensor.id)
    return liveStatus ? { ...sensor, status: liveStatus } : sensor
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Radio className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">IoT Monitoring Platform</h1>
              <p className="text-xs text-muted-foreground">Real-time sensor data visualization</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm ${
                isConnected
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-red-500/10 text-red-500"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                }`}
              />
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          {/* Stats Overview */}
          <StatsCards stats={stats} isConnected={isConnected} />

          {/* Main Dashboard Grid */}
          <div className="grid gap-6 lg:grid-cols-4">
            {/* Left Panel - Sensor Selection & Alerts */}
            <div className="space-y-6 lg:col-span-1">
              <SensorSelector
                sensors={sensors}
                selectedIds={selectedSensorIds}
                onSelectionChange={setSelectedSensorIds}
              />
              <AlertsPanel alerts={alerts} />
            </div>

            {/* Right Panel - Main Content */}
            <div className="space-y-6 lg:col-span-3">
              <Tabs defaultValue="realtime" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="realtime" className="flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    <span className="hidden sm:inline">Real-Time</span>
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    <span className="hidden sm:inline">Historical</span>
                  </TabsTrigger>
                  <TabsTrigger value="table" className="flex items-center gap-2">
                    <Table2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Data Table</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="realtime" className="mt-4 space-y-6">
                  <RealtimeChart
                    sensors={sensors}
                    readings={readings}
                    selectedSensorIds={selectedSensorIds}
                  />

                  {/* Sensor Cards Grid */}
                  <div>
                    <h2 className="mb-4 text-lg font-semibold">Sensor Overview</h2>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {sensors.map((sensor) => (
                        <SensorCard
                          key={sensor.id}
                          sensor={getSensorWithLiveStatus(sensor)}
                          reading={readings.get(sensor.id)}
                          liveStatus={statusUpdates.get(sensor.id)}
                        />
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="history" className="mt-4">
                  <HistoryChart sensors={sensors} selectedSensorIds={selectedSensorIds} />
                </TabsContent>

                <TabsContent value="table" className="mt-4">
                  <ReadingsTable sensors={sensors} liveReadings={readings} />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>IoT Monitoring Platform - Built with Next.js, MongoDB, and Server-Sent Events</p>
        </div>
      </footer>
    </div>
  )
}
