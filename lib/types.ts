// Sensor Types
export type SensorType = "temperature" | "humidity" | "pressure" | "motion" | "light"

export type SensorStatus = "online" | "offline" | "warning" | "error"

export interface Sensor {
  _id?: string
  id: string
  name: string
  type: SensorType
  location: string
  unit: string
  status: SensorStatus
  minThreshold?: number
  maxThreshold?: number
  createdAt: Date
  updatedAt: Date
}

export interface SensorReading {
  _id?: string
  sensorId: string
  value: number
  timestamp: Date
  metadata?: Record<string, unknown>
}

export interface AggregatedReading {
  timestamp: Date
  avg: number
  min: number
  max: number
  count: number
}

export interface SensorWithLatestReading extends Sensor {
  latestReading?: SensorReading
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Chart Data Types
export interface ChartDataPoint {
  timestamp: string
  [key: string]: number | string
}

// Dashboard Stats
export interface DashboardStats {
  totalSensors: number
  onlineSensors: number
  offlineSensors: number
  warningSensors: number
  totalReadings: number
  readingsLast24h: number
}

// SSE Event Types
export interface SSEEvent {
  type: "reading" | "status" | "alert"
  data: SensorReading | { sensorId: string; status: SensorStatus } | { sensorId: string; message: string }
}

// Sensor type configurations
export const SENSOR_CONFIG: Record<SensorType, { color: string; icon: string; unit: string }> = {
  temperature: { color: "hsl(25, 95%, 53%)", icon: "Thermometer", unit: "°C" },
  humidity: { color: "hsl(199, 89%, 48%)", icon: "Droplets", unit: "%" },
  pressure: { color: "hsl(262, 83%, 58%)", icon: "Gauge", unit: "hPa" },
  motion: { color: "hsl(142, 71%, 45%)", icon: "Activity", unit: "" },
  light: { color: "hsl(48, 96%, 53%)", icon: "Sun", unit: "lux" },
}
