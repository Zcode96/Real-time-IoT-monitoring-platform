"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, Search, RefreshCw, Table2, Download, Filter } from "lucide-react"
import type { Sensor, SensorReading } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ReadingsTableProps {
  sensors: Sensor[]
  liveReadings: Map<string, SensorReading>
}

type SortField = "sensorId" | "value" | "timestamp"
type SortDirection = "asc" | "desc"

export function ReadingsTable({ sensors, liveReadings }: ReadingsTableProps) {
  const [readings, setReadings] = useState<SensorReading[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState<SortField>("timestamp")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")

  const fetchReadings = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/readings?limit=100")
      const result = await response.json()
      if (result.success) {
        setReadings(result.data)
      }
    } catch (error) {
      console.error("Failed to fetch readings:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchReadings()
  }, [])

  // Merge live readings with historical
  const mergedReadings = [...readings]
  liveReadings.forEach((reading, sensorId) => {
    const existingIndex = mergedReadings.findIndex(
      (r) => r.sensorId === sensorId && new Date(r.timestamp).getTime() === new Date(reading.timestamp).getTime()
    )
    if (existingIndex === -1) {
      mergedReadings.unshift(reading)
    }
  })

  const getSensorName = (sensorId: string) => {
    return sensors.find((s) => s.id === sensorId)?.name || sensorId
  }

  const getSensorType = (sensorId: string) => {
    return sensors.find((s) => s.id === sensorId)?.type || "temperature"
  }

  const getSensorUnit = (sensorId: string) => {
    return sensors.find((s) => s.id === sensorId)?.unit || ""
  }

  // Filter and sort
  const filteredReadings = mergedReadings
    .filter((reading) => {
      const sensorName = getSensorName(reading.sensorId).toLowerCase()
      return sensorName.includes(searchTerm.toLowerCase()) || reading.sensorId.includes(searchTerm.toLowerCase())
    })
    .sort((a, b) => {
      let comparison = 0
      switch (sortField) {
        case "sensorId":
          comparison = getSensorName(a.sensorId).localeCompare(getSensorName(b.sensorId))
          break
        case "value":
          comparison = a.value - b.value
          break
        case "timestamp":
          comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          break
      }
      return sortDirection === "asc" ? comparison : -comparison
    })
    .slice(0, 50)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  return (
    <Card className="glass glass-hover overflow-hidden">
      <CardHeader className="border-b border-border/50 pb-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <Table2 className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <CardTitle className="text-lg">Data Logs</CardTitle>
              <p className="text-sm text-muted-foreground">
                {filteredReadings.length} entries
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search sensors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9 w-full bg-muted/50 pl-9 sm:w-[200px]"
              />
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 bg-muted/50"
            >
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filter</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 bg-muted/50"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-9 w-9 bg-muted/50"
              onClick={fetchReadings} 
              disabled={isLoading}
            >
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="w-[200px]">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => handleSort("sensorId")}
                  >
                    Sensor
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </Button>
                </TableHead>
                <TableHead className="w-[100px]">Type</TableHead>
                <TableHead className="w-[150px]">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => handleSort("value")}
                  >
                    Value
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => handleSort("timestamp")}
                  >
                    Timestamp
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReadings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Table2 className="h-8 w-8 opacity-50" />
                      <p>No readings found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredReadings.map((reading, index) => {
                  const sensorType = getSensorType(reading.sensorId)
                  const config = SENSOR_CONFIG[sensorType]
                  const isRecent = Date.now() - new Date(reading.timestamp).getTime() < 5000
                  
                  return (
                    <TableRow 
                      key={`${reading.sensorId}-${reading.timestamp}-${index}`}
                      className={cn(
                        "border-border/30 transition-colors",
                        isRecent && "bg-primary/5"
                      )}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div 
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: config.color }}
                          />
                          <span className="font-medium">{getSensorName(reading.sensorId)}</span>
                          {isRecent && (
                            <Badge className="h-5 bg-emerald-500/10 text-[10px] text-emerald-400 hover:bg-emerald-500/10">
                              LIVE
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="border-border/50 bg-muted/30 capitalize"
                        >
                          {sensorType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-medium tabular-nums">
                          {reading.value.toFixed(2)}
                        </span>
                        <span className="ml-1 text-muted-foreground">
                          {getSensorUnit(reading.sensorId)}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {new Date(reading.timestamp).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
