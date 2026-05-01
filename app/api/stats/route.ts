import { NextResponse } from "next/server"
import type { DashboardStats, ApiResponse } from "@/lib/types"
import { generateMockStats } from "@/lib/mock-data"

// GET /api/stats - Get dashboard statistics
export async function GET() {
  try {
    const stats = generateMockStats()

    return NextResponse.json<ApiResponse<DashboardStats>>({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Failed to fetch stats" },
      { status: 500 }
    )
  }
}
