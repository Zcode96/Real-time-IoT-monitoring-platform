import { NextRequest, NextResponse } from "next/server"
import type { AggregatedReading, ApiResponse, ChartDataPoint } from "@/lib/types"
import { MOCK_SENSORS, generateHistoricalReadings } from "@/lib/mock-data"

// GET /api/history - Get aggregated historical data
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const sensorIds = searchParams.get("sensorIds")?.split(",") || MOCK_SENSORS.map((s) => s.id)
    const hours = parseInt(searchParams.get("hours") || "24")
    const bucketMinutes = parseInt(searchParams.get("bucket") || "30")

    // Generate historical data for requested sensors
    const sensorsToQuery = MOCK_SENSORS.filter((s) => sensorIds.includes(s.id))

    // Create time buckets
    const now = Date.now()
    const bucketMs = bucketMinutes * 60 * 1000
    const totalBuckets = Math.ceil((hours * 60) / bucketMinutes)

    const chartData: ChartDataPoint[] = []

    for (let i = totalBuckets; i >= 0; i--) {
      const bucketTime = new Date(now - i * bucketMs)
      const dataPoint: ChartDataPoint = {
        timestamp: bucketTime.toISOString(),
      }

      // Add value for each sensor
      sensorsToQuery.forEach((sensor) => {
        const readings = generateHistoricalReadings(sensor, hours, bucketMinutes)
        const bucketReadings = readings.filter((r) => {
          const rTime = new Date(r.timestamp).getTime()
          return rTime >= bucketTime.getTime() - bucketMs / 2 && rTime < bucketTime.getTime() + bucketMs / 2
        })

        if (bucketReadings.length > 0) {
          const avg = bucketReadings.reduce((sum, r) => sum + r.value, 0) / bucketReadings.length
          dataPoint[sensor.id] = Number(avg.toFixed(2))
        }
      })

      chartData.push(dataPoint)
    }

    return NextResponse.json<ApiResponse<ChartDataPoint[]>>({
      success: true,
      data: chartData,
    })
  } catch (error) {
    console.error("Error fetching history:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch history" },
      { status: 500 }
    )
  }
}

// GET /api/history/aggregated - Get aggregated stats per sensor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sensorId, hours = 24 } = body

    const sensor = MOCK_SENSORS.find((s) => s.id === sensorId)
    if (!sensor) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Sensor not found" },
        { status: 404 }
      )
    }

    const readings = generateHistoricalReadings(sensor, hours, 5)
    const values = readings.map((r) => r.value)

    const aggregated: AggregatedReading = {
      timestamp: new Date(),
      avg: Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)),
      min: Number(Math.min(...values).toFixed(2)),
      max: Number(Math.max(...values).toFixed(2)),
      count: values.length,
    }

    return NextResponse.json<ApiResponse<AggregatedReading>>({
      success: true,
      data: aggregated,
    })
  } catch (error) {
    console.error("Error fetching aggregated data:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch aggregated data" },
      { status: 500 }
    )
  }
}
