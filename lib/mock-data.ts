import type { Sensor, SensorReading, SensorType, SensorStatus, DashboardStats } from "./types"

// Mock sensors for development/demo
export const MOCK_SENSORS: Sensor[] = [
  {
    id: "sensor-001",
    name: "Living Room Temp",
    type: "temperature",
    location: "Living Room",
    unit: "°C",
    status: "online",
    minThreshold: 18,
    maxThreshold: 28,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-002",
    name: "Kitchen Humidity",
    type: "humidity",
    location: "Kitchen",
    unit: "%",
    status: "online",
    minThreshold: 30,
    maxThreshold: 70,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-003",
    name: "Basement Pressure",
    type: "pressure",
    location: "Basement",
    unit: "hPa",
    status: "online",
    minThreshold: 980,
    maxThreshold: 1050,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-004",
    name: "Garage Motion",
    type: "motion",
    location: "Garage",
    unit: "",
    status: "warning",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-005",
    name: "Bedroom Light",
    type: "light",
    location: "Bedroom",
    unit: "lux",
    status: "online",
    minThreshold: 0,
    maxThreshold: 1000,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-006",
    name: "Office Temp",
    type: "temperature",
    location: "Office",
    unit: "°C",
    status: "online",
    minThreshold: 20,
    maxThreshold: 26,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-007",
    name: "Bathroom Humidity",
    type: "humidity",
    location: "Bathroom",
    unit: "%",
    status: "offline",
    minThreshold: 40,
    maxThreshold: 80,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
  {
    id: "sensor-008",
    name: "Outdoor Temp",
    type: "temperature",
    location: "Outdoor",
    unit: "°C",
    status: "online",
    minThreshold: -10,
    maxThreshold: 40,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
  },
]

// Generate realistic sensor values based on type
function generateSensorValue(type: SensorType): number {
  switch (type) {
    case "temperature":
      return 18 + Math.random() * 12 + Math.sin(Date.now() / 10000) * 3
    case "humidity":
      return 40 + Math.random() * 30 + Math.sin(Date.now() / 15000) * 10
    case "pressure":
      return 1000 + Math.random() * 30 + Math.sin(Date.now() / 20000) * 5
    case "motion":
      return Math.random() > 0.7 ? 1 : 0
    case "light":
      return 100 + Math.random() * 500 + Math.sin(Date.now() / 5000) * 100
    default:
      return Math.random() * 100
  }
}

// Generate a single mock reading
export function generateMockReading(sensor: Sensor): SensorReading {
  return {
    sensorId: sensor.id,
    value: Number(generateSensorValue(sensor.type).toFixed(2)),
    timestamp: new Date(),
  }
}

// Generate historical readings for a sensor
export function generateHistoricalReadings(
  sensor: Sensor,
  hoursBack: number = 24,
  intervalMinutes: number = 5
): SensorReading[] {
  const readings: SensorReading[] = []
  const now = Date.now()
  const intervalMs = intervalMinutes * 60 * 1000
  const totalReadings = Math.floor((hoursBack * 60) / intervalMinutes)

  for (let i = totalReadings; i >= 0; i--) {
    const timestamp = new Date(now - i * intervalMs)
    const baseValue = generateSensorValue(sensor.type)
    // Add some variation based on time
    const hourOfDay = timestamp.getHours()
    let timeVariation = 0

    if (sensor.type === "temperature") {
      // Temperature varies with time of day
      timeVariation = Math.sin(((hourOfDay - 6) / 24) * Math.PI * 2) * 3
    } else if (sensor.type === "light") {
      // Light is higher during day
      timeVariation = hourOfDay >= 6 && hourOfDay <= 18 ? 200 : -100
    }

    readings.push({
      sensorId: sensor.id,
      value: Number((baseValue + timeVariation).toFixed(2)),
      timestamp,
    })
  }

  return readings
}

// Generate mock dashboard stats
export function generateMockStats(): DashboardStats {
  const sensors = MOCK_SENSORS
  return {
    totalSensors: sensors.length,
    onlineSensors: sensors.filter((s) => s.status === "online").length,
    offlineSensors: sensors.filter((s) => s.status === "offline").length,
    warningSensors: sensors.filter((s) => s.status === "warning").length,
    totalReadings: Math.floor(Math.random() * 100000) + 50000,
    readingsLast24h: Math.floor(Math.random() * 5000) + 2000,
  }
}

// Simulate sensor status changes
export function simulateStatusChange(sensor: Sensor): SensorStatus {
  const random = Math.random()
  if (random > 0.95) return "offline"
  if (random > 0.9) return "warning"
  if (random > 0.85) return "error"
  return "online"
}
