'use client'

import { useEffect, useState } from 'react'

type Recommendation = {
  sku_id: string
  move_from: string
  move_to: string
  quantity_to_transfer: number
  reason: string
  explanation: string
  priority: string
}

type ApiResponse = {
  recommendations: Recommendation[]
  total_actions: number
  logic_used: string
  error?: string
}

export default function InventoryRebalanceCard() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('http://localhost:8000/recommendations/inventory-rebalance')
        const json = await res.json()
        setData(json)
      } catch (error) {
        console.error('Failed to load inventory rebalance data', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold">Inventory Rebalancing</h2>
        <p className="text-sm text-gray-500">Loading recommendations...</p>
      </div>
    )
  }

  if (!data || data.error) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold">Inventory Rebalancing</h2>
        <p className="text-sm text-red-500">{data?.error || 'Failed to load recommendations'}</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Inventory Rebalancing</h2>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          {data.total_actions} actions
        </span>
      </div>

      <p className="mb-4 text-xs text-gray-500">{data.logic_used}</p>

      {data.recommendations.length === 0 ? (
        <p className="text-sm text-gray-500">No rebalancing actions needed.</p>
      ) : (
        <div className="space-y-4">
          {data.recommendations.map((item, index) => (
            <div key={index} className="rounded-xl border border-gray-200 p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium">
                  {item.sku_id}
                </span>
                <span
                  className={`rounded px-2 py-1 text-xs font-medium ${
                    item.priority === 'High'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-yellow-50 text-yellow-700'
                  }`}
                >
                  {item.priority}
                </span>
              </div>

              <p className="text-sm font-semibold text-gray-900">
                Move {item.quantity_to_transfer} units from {item.move_from} to {item.move_to}
              </p>

              <p className="mt-1 text-sm text-gray-600">{item.reason}</p>
              <p className="mt-2 text-xs text-gray-500">{item.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}