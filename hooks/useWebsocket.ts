"use client"

import { useEffect, useRef } from "react"
import type { WebSocketMessage } from "@/lib/types"

export function useWebSocket(gameCode: string, onMessage: (message: WebSocketMessage) => void) {
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000"

    // Try to connect to WebSocket if available
    try {
      const ws = new WebSocket(`${WS_URL}/ws/${gameCode.toUpperCase()}`)

      ws.onopen = () => {
        console.log("[v0] WebSocket connected")
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          onMessage(message)
        } catch (err) {
          console.error("[v0] Failed to parse WebSocket message:", err)
        }
      }

      ws.onerror = () => {
        console.log("[v0] WebSocket error - falling back to polling")
      }

      ws.onclose = () => {
        console.log("[v0] WebSocket closed")
      }

      wsRef.current = ws
    } catch (err) {
      console.log("[v0] WebSocket not available - using polling only")
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [gameCode, onMessage])
}
