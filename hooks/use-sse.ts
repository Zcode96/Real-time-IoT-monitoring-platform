"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { SensorReading, SensorStatus, SSEEvent } from "@/lib/types"

interface SSEState {
  isConnected: boolean
  readings: Map<string, SensorReading>
  alerts: Array<{ sensorId: string; message: string; timestamp: Date }>
  statusUpdates: Map<string, SensorStatus>
  error: string | null
}

export function useSSE(url: string = "/api/stream") {
  const [state, setState] = useState<SSEState>({
    isConnected: false,
    readings: new Map(),
    alerts: [],
    statusUpdates: new Map(),
    error: null,
  })

  const eventSourceRef = useRef<EventSource | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const maxReconnectAttempts = 5

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    try {
      const eventSource = new EventSource(url)
      eventSourceRef.current = eventSource

      eventSource.addEventListener("connected", (event) => {
        setState((prev) => ({ ...prev, isConnected: true, error: null }))
        reconnectAttemptsRef.current = 0
      })

      eventSource.addEventListener("reading", (event) => {
        const { data } = JSON.parse(event.data) as SSEEvent
        const reading = data as SensorReading

        setState((prev) => {
          const newReadings = new Map(prev.readings)
          newReadings.set(reading.sensorId, reading)
          return { ...prev, readings: newReadings }
        })
      })

      eventSource.addEventListener("alert", (event) => {
        const { data } = JSON.parse(event.data) as SSEEvent
        const alert = data as { sensorId: string; message: string }

        setState((prev) => ({
          ...prev,
          alerts: [
            { ...alert, timestamp: new Date() },
            ...prev.alerts.slice(0, 49), // Keep last 50 alerts
          ],
        }))
      })

      eventSource.addEventListener("status", (event) => {
        const { data } = JSON.parse(event.data) as SSEEvent
        const statusUpdate = data as { sensorId: string; status: SensorStatus }

        setState((prev) => {
          const newStatusUpdates = new Map(prev.statusUpdates)
          newStatusUpdates.set(statusUpdate.sensorId, statusUpdate.status)
          return { ...prev, statusUpdates: newStatusUpdates }
        })
      })

      eventSource.onerror = () => {
        setState((prev) => ({ ...prev, isConnected: false }))
        eventSource.close()

        // Attempt to reconnect with exponential backoff
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000)
          reconnectAttemptsRef.current++

          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, delay)
        } else {
          setState((prev) => ({
            ...prev,
            error: "Connection lost. Please refresh the page.",
          }))
        }
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isConnected: false,
        error: "Failed to connect to stream",
      }))
    }
  }, [url])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }
    setState((prev) => ({ ...prev, isConnected: false }))
  }, [])

  useEffect(() => {
    connect()

    return () => {
      disconnect()
    }
  }, [connect, disconnect])

  return {
    ...state,
    connect,
    disconnect,
    getLatestReading: (sensorId: string) => state.readings.get(sensorId),
    getSensorStatus: (sensorId: string) => state.statusUpdates.get(sensorId),
  }
}
