"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"
import type { Game } from "@/lib/types"
import { api } from "@/lib/api"

interface AdminHeaderProps {
  game: Game
  gameCode: string
  onStartGame: () => void
}

export default function AdminHeader({ game, gameCode, onStartGame }: AdminHeaderProps) {
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null)
  const playerCount = Object.keys(game.players).length
  const finishedCount = game.finished.length

  useEffect(() => {
    if (!game.started || !game.start_time) return

    const interval = setInterval(() => {
      const elapsed = Math.floor(Date.now() / 1000 - game.start_time!)
      const total = game.duration * 60
      const remaining = total - elapsed
      if (remaining <= 0) {
        setTimeRemaining("0:00")
      } else {
        const mins = Math.floor(remaining / 60)
        const secs = remaining % 60
        setTimeRemaining(`${mins}:${secs.toString().padStart(2, "0")}`)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [game.started, game.start_time, game.duration])

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-gray-600">
            Game Code: <span className="font-mono font-bold text-blue-600 text-xl">{gameCode}</span>
          </p>
        </div>
        {game.started && timeRemaining && (
          <div className="text-right">
            <div className="text-2xl font-bold flex items-center gap-2">
              <Clock className="w-6 h-6" />
              {timeRemaining}
            </div>
            <div className="text-sm text-gray-600">Time Remaining</div>
          </div>
        )}
      </div>

      <div className="flex gap-4 text-sm">
        <div className="bg-blue-50 px-4 py-2 rounded">
          <span className="font-semibold">Players:</span> {playerCount}
        </div>
        {game.started && (
          <div className="bg-green-50 px-4 py-2 rounded">
            <span className="font-semibold">Finished:</span> {finishedCount}
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-4">
        {!game.started && (
          <button
            onClick={onStartGame}
            disabled={playerCount === 0}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-300"
          >
            Start Game
          </button>
        )}

        <button
          onClick={async () => {
            const ok = confirm("End this game for all players? This cannot be undone.")
            if (!ok) return
            try {
              await api.endGame(gameCode)
              alert("Game ended")
            } catch (err: unknown) {
              console.error(err)
              let msg = ""
              if (err && typeof err === "object") {
                const e = err as Record<string, unknown>
                if (typeof e.message === "string") msg = e.message
              } else if (typeof err === "string") {
                msg = err
              }
              alert(msg || "Failed to end game")
            }
          }}
          className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700"
        >
          End Game
        </button>

        <button
          onClick={async () => {
            try {
              const csvText = await api.exportGameCSV(gameCode)
              const blob = new Blob([csvText], { type: "text/csv" })
              const url = URL.createObjectURL(blob)
              const a = document.createElement("a")
              a.href = url
              a.download = `${gameCode}_export.csv`
              document.body.appendChild(a)
              a.click()
              a.remove()
              URL.revokeObjectURL(url)
            } catch (err: unknown) {
              console.error(err)
              let msg = ""
              if (err && typeof err === "object") {
                const e = err as Record<string, unknown>
                if (typeof e.message === "string") msg = e.message
              } else if (typeof err === "string") {
                msg = err
              }
              alert(msg || "Failed to download CSV")
            }
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
        >
          Download CSV
        </button>
      </div>
    </div>
  )
}
