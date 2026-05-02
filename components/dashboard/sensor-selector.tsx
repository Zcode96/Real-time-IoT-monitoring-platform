"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Layers, ChevronRight } from "lucide-react"
import type { Sensor, SensorType } from "@/lib/types"
import { SENSOR_CONFIG } from "@/lib/types"
import { cn } from "@/lib/utils"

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
    <Card className="glass glass-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Layers className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Sensors</CardTitle>
              <p className="text-xs text-muted-foreground">
                {selectedIds.length} of {sensors.length} selected
              </p>
            </div>
          </div>
          <button
            onClick={handleSelectAll}
            className="rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
          >
            {selectedIds.length === sensors.length ? "Clear" : "All"}
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[220px] pr-4">
          <div className="space-y-4">
            {Object.entries(groupedSensors).map(([type, typeSensors]) => {
              const config = SENSOR_CONFIG[type as SensorType]
              const selectedInGroup = typeSensors.filter(s => selectedIds.includes(s.id)).length
              
              return (
                <div key={type}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: config.color }}
                      />
                      <span className="text-sm font-medium capitalize">{type}</span>
                    </div>
                    <Badge 
                      variant="outline" 
                      className="h-5 px-1.5 text-[10px] border-border bg-muted/50"
                    >
                      {selectedInGroup}/{typeSensors.length}
                    </Badge>
                  </div>
                  <div className="space-y-1 pl-4">
                    {typeSensors.map((sensor) => {
                      const isSelected = selectedIds.includes(sensor.id)
                      return (
                        <div 
                          key={sensor.id} 
                          className={cn(
                            "group flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors cursor-pointer",
                            isSelected ? "bg-primary/10" : "hover:bg-muted/50"
                          )}
                          onClick={() => handleToggle(sensor.id)}
                        >
                          <Checkbox
                            id={sensor.id}
                            checked={isSelected}
                            onCheckedChange={() => handleToggle(sensor.id)}
                            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                          />
                          <Label
                            htmlFor={sensor.id}
                            className="flex-1 text-sm font-normal cursor-pointer"
                          >
                            {sensor.name}
                          </Label>
                          <ChevronRight className={cn(
                            "h-3 w-3 text-muted-foreground transition-transform",
                            isSelected && "rotate-90 text-primary"
                          )} />
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
