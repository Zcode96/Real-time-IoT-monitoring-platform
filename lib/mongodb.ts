import { MongoClient, Db, Collection } from "mongodb"
import type { Sensor, SensorReading } from "./types"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const DB_NAME = process.env.MONGODB_DB || "iot_monitoring"

let client: MongoClient | null = null
let db: Db | null = null

export async function connectToDatabase(): Promise<Db> {
  if (db) {
    return db
  }

  try {
    client = new MongoClient(MONGODB_URI)
    await client.connect()
    db = client.db(DB_NAME)

    // Create indexes for better query performance
    await ensureIndexes(db)

    console.log("Connected to MongoDB")
    return db
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error)
    throw error
  }
}

async function ensureIndexes(database: Db): Promise<void> {
  const sensorsCollection = database.collection("sensors")
  const readingsCollection = database.collection("readings")

  // Sensor indexes
  await sensorsCollection.createIndex({ id: 1 }, { unique: true })
  await sensorsCollection.createIndex({ type: 1 })
  await sensorsCollection.createIndex({ status: 1 })

  // Reading indexes for time-series queries
  await readingsCollection.createIndex({ sensorId: 1, timestamp: -1 })
  await readingsCollection.createIndex({ timestamp: -1 })
}

export function getSensorsCollection(): Collection<Sensor> {
  if (!db) {
    throw new Error("Database not connected")
  }
  return db.collection<Sensor>("sensors")
}

export function getReadingsCollection(): Collection<SensorReading> {
  if (!db) {
    throw new Error("Database not connected")
  }
  return db.collection<SensorReading>("readings")
}

export async function closeDatabaseConnection(): Promise<void> {
  if (client) {
    await client.close()
    client = null
    db = null
  }
}
