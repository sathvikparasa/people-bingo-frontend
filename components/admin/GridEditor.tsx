"use client"

interface GridEditorProps {
  cells: string[]
  onUpdateCell: (index: number, value: string) => void
}

export default function GridEditor({ cells, onUpdateCell }: GridEditorProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4">
      <h2 className="text-lg font-semibold mb-3">Edit Bingo Grid</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {cells.map((cell, idx) => (
          <div key={idx}>
            {idx === 12 ? (
              <div className="border-2 border-yellow-400 rounded p-2 text-center font-semibold bg-yellow-50 h-24 flex items-center justify-center">
                FREE SPACE
              </div>
            ) : (
              <textarea
                value={cell}
                onChange={(e) => onUpdateCell(idx, e.target.value)}
                className="w-full border rounded p-2 text-sm resize-none h-24"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
