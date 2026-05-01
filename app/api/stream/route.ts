import { NextRequest } from "next/server"
import { MOCK_SENSORS, generateMockReading, simulateStatusChange } from "@/lib/mock-data"
import type { SensorReading, SSEEvent } from "@/lib/types"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial connection event
      const connectEvent = `event: connected\ndata: ${JSON.stringify({ message: "Connected to sensor stream", timestamp: new Date().toISOString() })}\n\n`
      controller.enqueue(encoder.encode(connectEvent))

      // Generate readings at interval
      const interval = setInterval(() => {
        try {
          // Generate readings for all online sensors
          const onlineSensors = MOCK_SENSORS.filter((s) => s.status !== "offline")

          onlineSensors.forEach((sensor) => {
            const reading = generateMockReading(sensor)

            // Send reading event
            const readingEvent: SSEEvent = {
              type: "reading",
              data: reading,
            }
            const readingData = `event: reading\ndata: ${JSON.stringify(readingEvent)}\n\n`
            controller.enqueue(encoder.encode(readingData))

            // Check thresholds and send alerts
            if (sensor.maxThreshold && reading.value > sensor.maxThreshold) {
              const alertEvent: SSEEvent = {
                type: "alert",
                data: {
                  sensorId: sensor.id,
                  message: `${sensor.name} exceeded max threshold: ${reading.value} > ${sensor.maxThreshold}`,
                },
              }
              const alertData = `event: alert\ndata: ${JSON.stringify(alertEvent)}\n\n`
              controller.enqueue(encoder.encode(alertData))
            }

            if (sensor.minThreshold && reading.value < sensor.minThreshold) {
              const alertEvent: SSEEvent = {
                type: "alert",
                data: {
                  sensorId: sensor.id,
                  message: `${sensor.name} below min threshold: ${reading.value} < ${sensor.minThreshold}`,
                },
              }
              const alertData = `event: alert\ndata: ${JSON.stringify(alertEvent)}\n\n`
              controller.enqueue(encoder.encode(alertData))
            }
          })

          // Occasionally simulate status changes
          if (Math.random() > 0.95) {
            const randomSensor = MOCK_SENSORS[Math.floor(Math.random() * MOCK_SENSORS.length)]
            const newStatus = simulateStatusChange(randomSensor)

            const statusEvent: SSEEvent = {
              type: "status",
              data: {
                sensorId: randomSensor.id,
                status: newStatus,
              },
            }
            const statusData = `event: status\ndata: ${JSON.stringify(statusEvent)}\n\n`
            controller.enqueue(encoder.encode(statusData))
          }
        } catch (error) {
          console.error("Error generating stream data:", error)
        }
      }, 2000) // Send updates every 2 seconds

      // Cleanup on close
      request.signal.addEventListener("abort", () => {
        clearInterval(interval)
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}
