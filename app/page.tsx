"use client"

import { useState } from "react"
import Home from "@/components/Home"
import Admin from "@/components/Admin"
import Player from "@/components/Player"

type View = "home" | "admin" | "player"

export default function Page() {
  const [view, setView] = useState<View>("home")
  const [gameCode, setGameCode] = useState("")
  const [playerName, setPlayerName] = useState("")

  const handleNavigate = (newView: View, code?: string, name?: string) => {
    setView(newView)
    if (code) setGameCode(code)
    if (name) setPlayerName(name)
  }

  if (view === "admin") {
    return <Admin gameCode={gameCode} onNavigate={() => handleNavigate("home")} />
  }

  if (view === "player") {
    return <Player gameCode={gameCode} playerName={playerName} onNavigate={() => handleNavigate("home")} />
  }

  return <Home onNavigate={handleNavigate} />
}
