import { NextRequest, NextResponse } from "next/server"
import type { SensorReading, ApiResponse } from "@/lib/types"
import { MOCK_SENSORS, generateHistoricalReadings } from "@/lib/mock-data"

// In-memory readings store
let readings: SensorReading[] = []

// Initialize with some historical data
MOCK_SENSORS.forEach((sensor) => {
  readings.push(...generateHistoricalReadings(sensor, 24, 5))
})

// GET /api/readings - Get readings with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const sensorId = searchParams.get("sensorId")
    const startTime = searchParams.get("startTime")
    const endTime = searchParams.get("endTime")
    const limit = parseInt(searchParams.get("limit") || "100")

    let filteredReadings = [...readings]

    if (sensorId) {
      filteredReadings = filteredReadings.filter((r) => r.sensorId === sensorId)
    }

    if (startTime) {
      const start = new Date(startTime)
      filteredReadings = filteredReadings.filter((r) => new Date(r.timestamp) >= start)
    }

    if (endTime) {
      const end = new Date(endTime)
      filteredReadings = filteredReadings.filter((r) => new Date(r.timestamp) <= end)
    }

    // Sort by timestamp descending and limit
    filteredReadings.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    filteredReadings = filteredReadings.slice(0, limit)

    return NextResponse.json<ApiResponse<SensorReading[]>>({
      success: true,
      data: filteredReadings,
    })
  } catch (error) {
    console.error("Error fetching readings:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch readings" },
      { status: 500 }
    )
  }
}

// POST /api/readings - Ingest new readings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Handle single reading or batch
    const newReadings: SensorReading[] = Array.isArray(body) ? body : [body]

    const processedReadings = newReadings.map((reading) => ({
      sensorId: reading.sensorId,
      value: reading.value,
      timestamp: reading.timestamp ? new Date(reading.timestamp) : new Date(),
      metadata: reading.metadata,
    }))

    readings.push(...processedReadings)

    // Keep only last 10000 readings in memory
    if (readings.length > 10000) {
      readings = readings.slice(-10000)
    }

    return NextResponse.json<ApiResponse<SensorReading[]>>(
      {
        success: true,
        data: processedReadings,
        message: `${processedReadings.length} reading(s) ingested successfully`,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error ingesting readings:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to ingest readings" },
      { status: 500 }
    )
  }
}
