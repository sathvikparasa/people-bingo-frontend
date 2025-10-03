"use client"

import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { useWebSocket } from "@/hooks/useWebsocket"
import type { Game, Insight } from "@/lib/types"
import AdminHeader from "./admin/AdminHeader"
import GridEditor from "./admin/GridEditor"
import Leaderboard from "./admin/Leaderboard"
import Insights from "./admin/Insights"

interface AdminProps {
  gameCode: string
  onNavigate: (view: "home") => void
}

export default function Admin({ gameCode }: AdminProps) {
  const [game, setGame] = useState<Game | null>(null)
  const [insights, setInsights] = useState<Insight[] | null>(null)
  const [loading, setLoading] = useState(true)

  const loadGame = async () => {
    try {
      const data = await api.getGame(gameCode)
      setGame(data)
      if (data.started) {
        const insightsData = await api.getInsights(gameCode)
        setInsights(insightsData.insights)
      }
    } catch (err) {
      console.error("Failed to load game:", err)
    }
    setLoading(false)
  }

  useWebSocket(gameCode, (message) => {
    if (message.type === "player_joined" || message.type === "player_finished" || message.type === "game_started") {
      loadGame()
    }
  })

  useEffect(() => {
    loadGame()
    const interval = setInterval(loadGame, 5000)
    return () => clearInterval(interval)
  }, [gameCode])

  const handleUpdateCell = async (index: number, value: string) => {
    try {
      await api.updateCell(gameCode, index, value)
      loadGame()
    } catch (err) {
      console.error("Failed to update cell:", err)
    }
  }

  const handleStartGame = async () => {
    try {
      await api.startGame(gameCode)
      loadGame()
    } catch (err) {
      alert("Failed to start game")
    }
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!game) return <div className="p-8 text-center">Game not found</div>

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <AdminHeader game={game} gameCode={gameCode} onStartGame={handleStartGame} />

        {!game.started && <GridEditor cells={game.cells} onUpdateCell={handleUpdateCell} />}

        {game.started && (
          <>
            <Leaderboard finished={game.finished} startTime={game.start_time} />
            <Insights insights={insights} />
          </>
        )}
      </div>
    </div>
  )
}
