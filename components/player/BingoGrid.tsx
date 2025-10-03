"use client"

import React, { useState, useEffect } from "react"

interface BingoGridProps {
  cells: string[]
  playerGrid: string[]
  onFillCell: (cellIndex: number, nameValue: string) => void
  disabled: boolean
  onEditingChange?: (isEditing: boolean) => void
}

export default function BingoGrid({ cells, playerGrid, onFillCell, disabled, onEditingChange }: BingoGridProps) {
  // Local edit/draft state so typing is instant and we only call
  // onFillCell (which hits the backend) when the user explicitly confirms.
  const [drafts, setDrafts] = useState<string[]>(() => playerGrid.map((v) => v || ""))
  const [editing, setEditing] = useState<Record<number, boolean>>({})

  // Keep drafts in sync when playerGrid changes (e.g. remote updates).
  // Do NOT overwrite drafts for cells the user is actively editing.
  useEffect(() => {
    setDrafts((prev) => {
      const next = playerGrid.map((v) => v || "")
      // preserve any draft for indices that are currently being edited
      return next.map((val, idx) => (editing[idx] ? prev[idx] ?? val : val))
    })
    // do not clear editing state here — let the user finish editing
  }, [playerGrid, editing])

  // Inform parent when editing state changes (so parent can pause polling)
    useEffect(() => {
      if (onEditingChange) {
        const anyEditing = Object.values(editing).some(Boolean)
    try { onEditingChange(anyEditing) } catch { /* ignore */ }
      }
      // intentionally exclude onEditingChange from deps to avoid unnecessary calls
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editing])

  const startEdit = (idx: number) => {
    if (disabled) return
    setEditing((s) => ({ ...s, [idx]: true }))
  }

  const cancelEdit = (idx: number) => {
    setDrafts((d) => {
      const copy = [...d]
      copy[idx] = playerGrid[idx] || ""
      return copy
    })
    setEditing((s) => ({ ...s, [idx]: false }))
  }

  const confirmEdit = async (idx: number) => {
    const value = drafts[idx] || ""
    // don't send empty values
    if (!value.trim()) return
    try {
      await onFillCell(idx, value)
      setEditing((s) => ({ ...s, [idx]: false }))
    } catch (err) {
      // keep the draft so user can retry
      console.error("Failed to confirm cell:", err)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="grid grid-cols-5 gap-2">
        {cells.map((cell, idx) => (
          <div key={idx} className="border rounded p-2">
            <p className="text-xs mb-2 font-medium line-clamp-2">{cell}</p>
            {idx === 12 ? (
              <div className="bg-yellow-100 rounded px-2 py-1 text-center text-xs font-semibold">FREE</div>
            ) : (
              <div>
                {/* If not editing and there's a saved value, show it with an edit button */}
                {!editing[idx] && (playerGrid[idx] || "").trim() ? (
                  <div className="flex items-center justify-between">
                    <div className="text-sm">{playerGrid[idx]}</div>
                    <button
                      type="button"
                      onClick={() => startEdit(idx)}
                      disabled={disabled}
                      className="ml-2 text-gray-500 hover:text-gray-700 text-xs"
                      aria-label={`Edit cell ${idx}`}
                    >
                      ✏️
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={drafts[idx] || ""}
                      onChange={(e) => setDrafts((d) => { const c = [...d]; c[idx] = e.target.value; return c })}
                      onFocus={() => setEditing((s) => ({ ...s, [idx]: true }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); confirmEdit(idx) } }}
                      placeholder="Name"
                      className="w-full border rounded px-2 py-1 text-xs"
                      disabled={disabled}
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => confirmEdit(idx)}
                        disabled={disabled || !(drafts[idx] || "").trim()}
                        className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs"
                        aria-label={`Confirm cell ${idx}`}
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        onClick={() => cancelEdit(idx)}
                        disabled={disabled}
                        className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                        aria-label={`Cancel edit ${idx}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
