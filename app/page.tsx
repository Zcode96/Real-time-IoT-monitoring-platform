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
import { SystemHealth } from "@/components/dashboard/system-health"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity, BarChart3, Table2, Settings2, Zap } from "lucide-react"
import type { Sensor, DashboardStats } from "@/lib/types"

export default function Dashboard() {
  const [sensors, setSensors] = useState<Sensor[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [selectedSensorIds, setSelectedSensorIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const { isConnected, readings, alerts, statusUpdates } = useSSE()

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

  const getSensorWithLiveStatus = (sensor: Sensor) => {
    const liveStatus = statusUpdates.get(sensor.id)
    return liveStatus ? { ...sensor, status: liveStatus } : sensor
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-grid">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full border-4 border-primary/10" />
          </div>
          <div className="text-center">
            <p className="text-lg font-medium text-foreground">Initializing Dashboard</p>
            <p className="text-sm text-muted-foreground">Connecting to sensors...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-grid">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1800px] items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary glow-sm">
                <Zap className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">IoT Command Center</h1>
              <p className="text-xs text-muted-foreground">Real-time sensor monitoring</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-full bg-muted/50 px-4 py-2 text-sm md:flex">
              <span className="text-muted-foreground">Last sync:</span>
              <span className="font-mono text-foreground">{new Date().toLocaleTimeString()}</span>
            </div>
            
            <div
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                isConnected
                  ? "bg-emerald-500/10 text-emerald-400 glow-online"
                  : "bg-red-500/10 text-red-400 glow-offline"
              }`}
            >
              <span className={`relative flex h-2 w-2`}>
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${isConnected ? "bg-emerald-400" : "bg-red-400"}`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${isConnected ? "bg-emerald-400" : "bg-red-400"}`} />
              </span>
              {isConnected ? "Live" : "Offline"}
            </div>

            <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <Settings2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1800px] px-6 py-6">
        <div className="space-y-6">
          {/* Stats Overview - Full Width */}
          <StatsCards stats={stats} isConnected={isConnected} />

          {/* Bento Grid Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Sidebar */}
            <div className="space-y-6 lg:col-span-3">
              <SystemHealth sensors={sensors} readings={readings} statusUpdates={statusUpdates} />
              <SensorSelector
                sensors={sensors}
                selectedIds={selectedSensorIds}
                onSelectionChange={setSelectedSensorIds}
              />
              <AlertsPanel alerts={alerts} />
            </div>

            {/* Main Content Area */}
            <div className="space-y-6 lg:col-span-9">
              {/* Quick Actions Row */}
              <QuickActions sensors={sensors} />
              
              {/* Tabs */}
              <Tabs defaultValue="realtime" className="w-full">
                <TabsList className="glass grid w-full grid-cols-3 p-1">
                  <TabsTrigger value="realtime" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Activity className="h-4 w-4" />
                    <span>Real-Time</span>
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <BarChart3 className="h-4 w-4" />
                    <span>Analytics</span>
                  </TabsTrigger>
                  <TabsTrigger value="table" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Table2 className="h-4 w-4" />
                    <span>Data Logs</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="realtime" className="mt-6 space-y-6">
                  <RealtimeChart
                    sensors={sensors}
                    readings={readings}
                    selectedSensorIds={selectedSensorIds}
                  />

                  {/* Sensor Cards Grid */}
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-lg font-semibold">Active Sensors</h2>
                      <span className="text-sm text-muted-foreground">{sensors.length} devices</span>
                    </div>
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

                <TabsContent value="history" className="mt-6">
                  <HistoryChart sensors={sensors} selectedSensorIds={selectedSensorIds} />
                </TabsContent>

                <TabsContent value="table" className="mt-6">
                  <ReadingsTable sensors={sensors} liveReadings={readings} />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6">
        <div className="mx-auto max-w-[1800px] px-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-muted-foreground">
              IoT Command Center v1.0 - Powered by Next.js, MongoDB & SSE
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span>API Status: <span className="text-emerald-400">Operational</span></span>
              <span>Latency: <span className="font-mono text-foreground">12ms</span></span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
