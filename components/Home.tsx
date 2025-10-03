"use client"

import { useState } from "react"
import { Plus, Users } from "lucide-react"
import { api } from "@/lib/api"

interface HomeProps {
  onNavigate: (view: "admin" | "player", gameCode: string, playerName?: string) => void
}

export default function Home({ onNavigate }: HomeProps) {
  const [joinCode, setJoinCode] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [loading, setLoading] = useState(false)

  const handleCreateGame = async () => {
    setLoading(true)
    try {
      const data = await api.createGame(15)
      onNavigate("admin", data.game_code)
    } catch (err) {
      alert("Failed to create game")
    }
    setLoading(false)
  }

  const handleJoinGame = async () => {
    if (!joinCode.trim() || !playerName.trim()) {
      alert("Please enter both game code and your name")
      return
    }

    setLoading(true)
    try {
      await api.joinGame(joinCode, playerName)
      onNavigate("player", joinCode.toUpperCase(), playerName)
    } catch (err) {
      alert("Failed to join game. Check the code and try again.")
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">People Bingo <br/> with AISC</h1>
          <p className="text-blue-100">Connect with others through fun challenges</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-6 mb-4">
          <button
            onClick={handleCreateGame}
            disabled={loading}
            className="w-full bg-green-600 text-black py-4 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-300 flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create New Game
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-black text-xl font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Join Game
          </h2>
          <input
            type="text"
            placeholder="Game Code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            className="w-full border border-black text-black rounded-lg px-4 py-3 mb-3 uppercase"
            maxLength={6}
          />
          <input
            type="text"
            placeholder="Your Name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            className="w-full border border-black text-black rounded-lg px-4 py-3 mb-4"
          />
          <button
            onClick={handleJoinGame}
            disabled={loading}
            className="w-full bg-blue-600 text-black py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300"
          >
            Join Game
          </button>
        </div>
      </div>
    </div>
  )
}
