"use client"

import { useEffect, useRef } from "react"
import type { WebSocketMessage } from "@/lib/types"

function deriveWebSocketBase() {
  const explicitWs = process.env.NEXT_PUBLIC_WS_URL
  const explicitApi = process.env.NEXT_PUBLIC_API_URL

  if (explicitWs) return explicitWs.replace(/\/$/, "")

  if (explicitApi) {
    try {
      const url = new URL(explicitApi)
      const proto = url.protocol === "https:" ? "wss:" : "ws:"
      return `${proto}//${url.host}`
    } catch (e) {
      // fallthrough to localhost
    }
  }

  return "ws://localhost:8000"
}

export function useWebSocket(gameCode: string, onMessage: (message: WebSocketMessage) => void) {
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const base = deriveWebSocketBase()
    // Assume server exposes websocket under /ws; if your server uses /api/ws set NEXT_PUBLIC_WS_URL explicitly
    const wsUrl = `${base}/ws/${gameCode.toUpperCase()}`.replace(/\/\/$/, "")

    // Try to connect to WebSocket if available
    try {
      const ws = new WebSocket(wsUrl)

      ws.onopen = () => {
        console.log("[v0] WebSocket connected ->", wsUrl)
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          onMessage(message)
        } catch (err) {
          console.error("[v0] Failed to parse WebSocket message:", err)
        }
      }

      ws.onerror = (err) => {
        console.log("[v0] WebSocket error for", wsUrl, "- falling back to polling", err)
      }

      ws.onclose = (ev) => {
        console.log("[v0] WebSocket closed", ev)
      }

      wsRef.current = ws
    } catch (err) {
      console.log("[v0] WebSocket not available - using polling only", err)
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [gameCode, onMessage])
}
