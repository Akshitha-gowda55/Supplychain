'use client'

import { useEffect, useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type ResilienceResponse = {
  network_resilience_score: number
  status: 'Green' | 'Yellow' | 'Red'
  risk_summary: {
    high_risk_suppliers: number
    disrupted_routes: number
    delayed_shipments: number
  }
}

export default function ResilienceCard() {
  const [data, setData] = useState<ResilienceResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const json = await fetchFromBackend('/resilience/scorecard')
        setData(json)
      } catch (error) {
        console.error('Failed to load resilience scorecard', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Network Resilience</h2>
        <p className="mt-2 text-sm text-gray-500">Loading scorecard...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Network Resilience</h2>
        <p className="mt-2 text-sm text-red-500">Failed to load scorecard.</p>
      </div>
    )
  }

  const statusClass =
    data.status === 'Green'
      ? 'bg-green-50 text-green-700'
      : data.status === 'Yellow'
      ? 'bg-yellow-50 text-yellow-700'
      : 'bg-red-50 text-red-700'

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Network Resilience</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>
          {data.status}
        </span>
      </div>

      <div className="mb-4 rounded-2xl bg-gray-50 p-4 text-center">
        <p className="text-sm text-gray-500">Resilience Score</p>
        <p className="mt-2 text-4xl font-bold text-gray-900">
          {data.network_resilience_score}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border p-3">
          <p className="text-xs text-gray-500">High-Risk Suppliers</p>
          <p className="mt-1 text-xl font-semibold">{data.risk_summary.high_risk_suppliers}</p>
        </div>
        <div className="rounded-xl border p-3">
          <p className="text-xs text-gray-500">Disrupted Routes</p>
          <p className="mt-1 text-xl font-semibold">{data.risk_summary.disrupted_routes}</p>
        </div>
        <div className="rounded-xl border p-3">
          <p className="text-xs text-gray-500">Delayed Shipments</p>
          <p className="mt-1 text-xl font-semibold">{data.risk_summary.delayed_shipments}</p>
        </div>
      </div>
    </div>
  )
}