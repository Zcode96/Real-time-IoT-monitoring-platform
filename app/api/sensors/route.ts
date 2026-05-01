import { NextRequest, NextResponse } from "next/server"
import type { Sensor, ApiResponse } from "@/lib/types"
import { MOCK_SENSORS, generateMockReading } from "@/lib/mock-data"

// In-memory store for demo (replace with MongoDB in production)
let sensors: Sensor[] = [...MOCK_SENSORS]

// GET /api/sensors - Get all sensors with optional latest reading
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get("type")
    const status = searchParams.get("status")
    const includeReading = searchParams.get("includeReading") === "true"

    let filteredSensors = [...sensors]

    if (type) {
      filteredSensors = filteredSensors.filter((s) => s.type === type)
    }

    if (status) {
      filteredSensors = filteredSensors.filter((s) => s.status === status)
    }

    // Add latest reading if requested
    if (includeReading) {
      const sensorsWithReadings = filteredSensors.map((sensor) => ({
        ...sensor,
        latestReading: generateMockReading(sensor),
      }))
      return NextResponse.json<ApiResponse<typeof sensorsWithReadings>>({
        success: true,
        data: sensorsWithReadings,
      })
    }

    return NextResponse.json<ApiResponse<Sensor[]>>({
      success: true,
      data: filteredSensors,
    })
  } catch (error) {
    console.error("Error fetching sensors:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch sensors" },
      { status: 500 }
    )
  }
}

// POST /api/sensors - Create a new sensor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const newSensor: Sensor = {
      id: `sensor-${Date.now()}`,
      name: body.name,
      type: body.type,
      location: body.location,
      unit: body.unit,
      status: "online",
      minThreshold: body.minThreshold,
      maxThreshold: body.maxThreshold,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    sensors.push(newSensor)

    return NextResponse.json<ApiResponse<Sensor>>(
      { success: true, data: newSensor, message: "Sensor created successfully" },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error creating sensor:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to create sensor" },
      { status: 500 }
    )
  }
}
