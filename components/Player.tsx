    "use client"

import { useState, useEffect } from "react"
import { Clock, Trophy, Users } from "lucide-react"
import { api } from "@/lib/api"
import { useWebSocket } from "@/hooks/useWebsocket"
import type { Game } from "@/lib/types"
import BingoGrid from "./player/BingoGrid"

interface PlayerProps {
  gameCode: string
  playerName: string
  onNavigate: (view: "home") => void
}

export default function Player({ gameCode, playerName }: PlayerProps) {
  const [game, setGame] = useState<Game | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditingCell, setIsEditingCell] = useState(false)

  const loadGame = async () => {
    try {
      const data = await api.getGame(gameCode)
      setGame(data)
    } catch (err) {
      console.error("Failed to load game:", err)
    }
    setLoading(false)
  }

  useWebSocket(gameCode, (message) => {
    if (message.type === "game_started" || message.type === "player_finished") {
      loadGame()
    }
  })

  useEffect(() => {
    loadGame()
    // Polling interval that can be paused while user is editing a cell to avoid clobbering drafts
    const startPolling = () => setInterval(() => { if (!isEditingCell) loadGame() }, 2000)
  const interval = startPolling()
  return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameCode, isEditingCell])

  const handleFillCell = async (cellIndex: number, nameValue: string) => {
    try {
      await api.updatePlayerCell(gameCode, playerName, cellIndex, nameValue)
      loadGame()
    } catch {
      console.error("Failed to update cell")
    }
  }

  const handleFinish = async () => {
    try {
      await api.finishGame(gameCode, playerName)
      loadGame()
    } catch (err) {
      alert("Failed to finish game. Make sure all cells are filled.")
    }
  }

  const getTimeRemaining = () => {
    if (!game?.started || !game?.start_time) return null
    const elapsed = Math.floor(Date.now() / 1000 - game.start_time)
    const total = game.duration * 60
    const remaining = total - elapsed
    if (remaining <= 0) return "0:00"
    const mins = Math.floor(remaining / 60)
    const secs = remaining % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const canFinish = () => {
    if (!game?.players[playerName]) return false
    const grid = game.players[playerName].grid
    return grid.every((cell, idx) => idx === 12 || cell.trim() !== "")
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!game) return <div className="p-8 text-center">Game not found</div>

  const playerData = game.players[playerName]
  const hasFinished = playerData?.completed

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">{playerName}</h1>
              <p className="text-sm text-gray-600">Code: {gameCode}</p>
            </div>
            {game.started && (
              <div className="flex items-center gap-2 text-lg font-semibold">
                <Clock className="w-5 h-5" />
                {getTimeRemaining()}
              </div>
            )}
          </div>
        </div>

        {!game.started ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-lg text-gray-600">Waiting for game to start...</p>
          </div>
        ) : (
          <>
          <div className="align-center text-red-600 text-center font-bold mb-4">
            <p>No duplicates in any row or column!</p>
          </div>
            <BingoGrid
              cells={game.cells}
                playerGrid={playerData?.grid || []}
                onFillCell={handleFillCell}
                disabled={hasFinished}
                onEditingChange={(editing) => {
                  setIsEditingCell(editing)
                  // when editing stops, refresh once to pick up any remote updates
                  if (!editing) loadGame()
                }}
            />

            {hasFinished ? (
              <div className="bg-green-100 border-2 border-green-600 rounded-lg p-4 text-center mt-4">
                <Trophy className="w-12 h-12 mx-auto mb-2 text-green-600" />
                <p className="font-bold text-green-800">You&apos;ve finished!</p>
              </div>
            ) : (
              <button
                onClick={handleFinish}
                disabled={!canFinish()}
                className="w-full mt-4 bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {canFinish() ? "Finish Game!" : "Fill all cells to finish"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
