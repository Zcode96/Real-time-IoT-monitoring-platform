"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Sensor, SensorType } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"

interface SensorSelectorProps {
  sensors: Sensor[]
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
}

export function SensorSelector({ sensors, selectedIds, onSelectionChange }: SensorSelectorProps) {
  const handleToggle = (sensorId: string) => {
    if (selectedIds.includes(sensorId)) {
      onSelectionChange(selectedIds.filter((id) => id !== sensorId))
    } else {
      onSelectionChange([...selectedIds, sensorId])
    }
  }

  const handleSelectAll = () => {
    if (selectedIds.length === sensors.length) {
      onSelectionChange([])
    } else {
      onSelectionChange(sensors.map((s) => s.id))
    }
  }

  // Group sensors by type
  const groupedSensors = sensors.reduce(
    (acc, sensor) => {
      if (!acc[sensor.type]) {
        acc[sensor.type] = []
      }
      acc[sensor.type].push(sensor)
      return acc
    },
    {} as Record<SensorType, Sensor[]>
  )

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Sensors</CardTitle>
            <CardDescription>Select sensors to display on charts</CardDescription>
          </div>
          <button
            onClick={handleSelectAll}
            className="text-xs text-primary hover:underline"
          >
            {selectedIds.length === sensors.length ? "Deselect all" : "Select all"}
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] pr-4">
          <div className="space-y-4">
            {Object.entries(groupedSensors).map(([type, typeSensors]) => (
              <div key={type}>
                <div className="mb-2 flex items-center gap-2">
                  <Badge
                    variant="outline"
                    style={{
                      borderColor: SENSOR_CONFIG[type as SensorType].color,
                      color: SENSOR_CONFIG[type as SensorType].color,
                    }}
                  >
                    {type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    ({typeSensors.length})
                  </span>
                </div>
                <div className="space-y-2 pl-2">
                  {typeSensors.map((sensor) => (
                    <div key={sensor.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={sensor.id}
                        checked={selectedIds.includes(sensor.id)}
                        onCheckedChange={() => handleToggle(sensor.id)}
                      />
                      <Label
                        htmlFor={sensor.id}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {sensor.name}
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({sensor.location})
                        </span>
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
