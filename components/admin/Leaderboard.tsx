"use client"

import { Trophy } from "lucide-react"
import type { FinishedPlayer } from "@/lib/types"

interface LeaderboardProps {
  finished: FinishedPlayer[]
  startTime: number | null
}

export default function Leaderboard({ finished }: LeaderboardProps) {
  if (finished.length === 0) return null

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-500" />
        Leaderboard
      </h2>
      <div className="space-y-2">
        {finished.map((player, idx) => (
          <div key={idx} className="flex items-center justify-between py-2 border-b">
            <span className="font-semibold">
              {idx + 1}. {player.name}
            </span>
            <span className="text-sm text-gray-600">{Math.floor(player.elapsed)}s</span>
          </div>
        ))}
      </div>
    </div>
  )
}
