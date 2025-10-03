"use client"

import { BarChart3 } from "lucide-react"
import type { Insight } from "@/lib/types"

interface InsightsProps {
  insights: Insight[] | null
}

export default function Insights({ insights }: InsightsProps) {
  if (!insights) return null

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <BarChart3 className="w-5 h-5" />
        Cell Insights
      </h2>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {insights.map((item) => (
          <div key={item.index} className="border-b pb-2">
            <p className="font-medium text-sm">{item.cell}</p>
            <p className="text-xs text-gray-600">
              {item.total_entries} entries ({item.unique_entries} unique)
            </p>
            {Object.keys(item.name_counts).length > 0 && (
              <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-2">
                {Object.entries(item.name_counts).map(([name, count]) => (
                  <span key={name} className="bg-gray-100 px-2 py-1 rounded">
                    {name}: {count}x
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
