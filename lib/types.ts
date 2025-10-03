export interface Game {
  code: string
  cells: string[]
  players: Record<string, Player>
  started: boolean
  duration: number
  start_time: number | null
  finished: FinishedPlayer[]
  created_at: number
}

export interface Player {
  name: string
  grid: string[]
  completed: boolean
  finish_time: number | null
  joined_at: number
}

export interface FinishedPlayer {
  name: string
  time: number
  elapsed: number
}

export interface Insight {
  index: number
  cell: string
  total_entries: number
  unique_entries: number
  name_counts: Record<string, number>
}

export interface WebSocketMessage {
  type: "player_joined" | "game_started" | "player_finished" | "cell_updated" | "ping"
  player_name?: string
  player_count?: number
  start_time?: number
  finish_time?: number
  position?: number
  index?: number
  value?: string
  message?: string
}
