const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "")
if (typeof window !== "undefined") {
  // show resolved API URL in browser console to help debug env issues
  // remove in production if noisy
  console.debug("Resolved API_URL:", API_URL)
}

export const api = {
  async createGame(duration = 15) {
    const res = await fetch(`${API_URL}/games/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ duration }),
    })
    if (!res.ok) throw new Error("Failed to create game")
    return res.json()
  },

  async getGame(gameCode: string) {
    const res = await fetch(`${API_URL}/games/${gameCode.toUpperCase()}`)
    if (!res.ok) throw new Error("Game not found")
    return res.json()
  },

  async joinGame(gameCode: string, playerName: string) {
    const res = await fetch(`${API_URL}/games/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game_code: gameCode.toUpperCase(), player_name: playerName }),
    })
    if (!res.ok) throw new Error("Failed to join game")
    return res.json()
  },

  async updateCell(gameCode: string, index: number, value: string) {
    const res = await fetch(`${API_URL}/games/update-cell`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game_code: gameCode.toUpperCase(), index, value }),
    })
    if (!res.ok) throw new Error("Failed to update cell")
    return res.json()
  },

  async startGame(gameCode: string) {
    const res = await fetch(`${API_URL}/games/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game_code: gameCode.toUpperCase() }),
    })
    if (!res.ok) throw new Error("Failed to start game")
    return res.json()
  },

  async updatePlayerCell(gameCode: string, playerName: string, cellIndex: number, nameValue: string) {
    const res = await fetch(`${API_URL}/games/update-player-cell`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        game_code: gameCode.toUpperCase(),
        player_name: playerName,
        cell_index: cellIndex,
        name_value: nameValue,
      }),
    })
    if (!res.ok) throw new Error("Failed to update cell")
    return res.json()
  },

  async finishGame(gameCode: string, playerName: string) {
    const res = await fetch(`${API_URL}/games/finish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game_code: gameCode.toUpperCase(), player_name: playerName }),
    })
    if (!res.ok) {
      const error = await res.json()
      throw new Error(error.detail || "Failed to finish game")
    }
    return res.json()
  },

  async getInsights(gameCode: string) {
    const res = await fetch(`${API_URL}/games/${gameCode.toUpperCase()}/insights`)
    if (!res.ok) throw new Error("Failed to get insights")
    return res.json()
  },

  async endGame(gameCode: string) {
    const res = await fetch(`${API_URL}/games/${gameCode.toUpperCase()}/end`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.detail || "Failed to end game")
    }
    return res.json()
  },

  async exportGameCSV(gameCode: string) {
    const res = await fetch(`${API_URL}/games/${gameCode.toUpperCase()}/export`)
    if (!res.ok) throw new Error("Failed to export CSV")
    const text = await res.text()
    return text
  },
}
