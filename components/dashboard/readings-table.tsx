"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { ArrowUpDown, Search, RefreshCw } from "lucide-react"
import type { Sensor, SensorReading } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"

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
    <Card className="bg-card">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Readings Log</CardTitle>
            <CardDescription>Recent sensor readings with search and sort</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search sensors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-[200px]"
              />
            </div>
            <Button variant="outline" size="icon" onClick={fetchReadings} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8"
                    onClick={() => handleSort("sensorId")}
                  >
                    Sensor
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Type</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8"
                    onClick={() => handleSort("value")}
                  >
                    Value
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8"
                    onClick={() => handleSort("timestamp")}
                  >
                    Timestamp
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReadings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No readings found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredReadings.map((reading, index) => {
                  const sensorType = getSensorType(reading.sensorId)
                  return (
                    <TableRow key={`${reading.sensorId}-${reading.timestamp}-${index}`}>
                      <TableCell className="font-medium">{getSensorName(reading.sensorId)}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: SENSOR_CONFIG[sensorType].color,
                            color: SENSOR_CONFIG[sensorType].color,
                          }}
                        >
                          {sensorType}
                        </Badge>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {reading.value.toFixed(2)} {getSensorUnit(reading.sensorId)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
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
