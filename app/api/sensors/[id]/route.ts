import { NextRequest, NextResponse } from "next/server"
import type { Sensor, ApiResponse } from "@/lib/types"
import { MOCK_SENSORS } from "@/lib/mock-data"

// In-memory store for demo
let sensors: Sensor[] = [...MOCK_SENSORS]

// GET /api/sensors/[id] - Get a specific sensor
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sensor = sensors.find((s) => s.id === id)

    if (!sensor) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Sensor not found" },
        { status: 404 }
      )
    }

    return NextResponse.json<ApiResponse<Sensor>>({
      success: true,
      data: sensor,
    })
  } catch (error) {
    console.error("Error fetching sensor:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch sensor" },
      { status: 500 }
    )
  }
}

// PUT /api/sensors/[id] - Update a sensor
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const index = sensors.findIndex((s) => s.id === id)

    if (index === -1) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Sensor not found" },
        { status: 404 }
      )
    }

    sensors[index] = {
      ...sensors[index],
      ...body,
      updatedAt: new Date(),
    }

    return NextResponse.json<ApiResponse<Sensor>>({
      success: true,
      data: sensors[index],
      message: "Sensor updated successfully",
    })
  } catch (error) {
    console.error("Error updating sensor:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to update sensor" },
      { status: 500 }
    )
  }
}

// DELETE /api/sensors/[id] - Delete a sensor
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const index = sensors.findIndex((s) => s.id === id)

    if (index === -1) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Sensor not found" },
        { status: 404 }
      )
    }

    sensors.splice(index, 1)

    return NextResponse.json<ApiResponse<null>>({
      success: true,
      message: "Sensor deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting sensor:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to delete sensor" },
      { status: 500 }
    )
  }
}
