'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'
type RiskResponse = {
  risk_level?: string
  score?: number
  disruption_type?: string
  recommendation?: string
  message?: string
}

export default function RiskCard() {
  const [supplierDelayDays, setSupplierDelayDays] = useState(3)
  const [demandChangePercent, setDemandChangePercent] = useState(15)
  const [portStatus, setPortStatus] = useState('normal')

  const [result, setResult] = useState<RiskResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAnalyzeRisk() {
    try {
      setLoading(true)
      setError('')

     const data = await fetchFromBackend(
  `/risk/stockout?sku_id=SKU01&region_id=RGN2`
)

      setResult(data)
    } catch (err) {
      setError('Failed to analyze risk')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function getRiskBadgeClass(riskLevel?: string) {
    if (riskLevel === 'High') return 'bg-red-100 text-red-700'
    if (riskLevel === 'Medium') return 'bg-yellow-100 text-yellow-700'
    if (riskLevel === 'Low') return 'bg-green-100 text-green-700'
    return 'bg-gray-100 text-gray-700'
  }

  return (
    <section className="mb-10">
      <div className="rounded-2xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Risk Analysis
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Supplier Delay (days)
            </label>
            <input
              type="number"
              value={supplierDelayDays}
              onChange={(e) => setSupplierDelayDays(Number(e.target.value))}
              className="w-full rounded-xl border border-gray-300 p-3 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Demand Change (%)
            </label>
            <input
              type="number"
              value={demandChangePercent}
              onChange={(e) => setDemandChangePercent(Number(e.target.value))}
              className="w-full rounded-xl border border-gray-300 p-3 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Port Status
            </label>
            <select
              value={portStatus}
              onChange={(e) => setPortStatus(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 outline-none"
            >
              <option value="normal">Normal</option>
              <option value="congested">Congested</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleAnalyzeRisk}
              disabled={loading}
              className="w-full rounded-xl bg-black px-5 py-3 text-white disabled:opacity-50"
            >
              {loading ? 'Analyzing...' : 'Analyze Risk'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border p-4">
              <p className="text-sm text-gray-500">Risk Level</p>
              <div className="mt-2">
                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${getRiskBadgeClass(
                    result.risk_level
                  )}`}
                >
                  {result.risk_level || 'N/A'}
                </span>
              </div>
            </div>

            <div className="rounded-xl border p-4">
              <p className="text-sm text-gray-500">Risk Score</p>
              <p className="mt-1 text-lg font-semibold">
                {result.score ?? 'N/A'}
              </p>
            </div>

            <div className="rounded-xl border p-4 md:col-span-2">
              <p className="text-sm text-gray-500">Disruption Type</p>
              <p className="mt-1 text-lg font-semibold">
                {result.disruption_type || 'N/A'}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 md:col-span-2">
              <p className="text-sm text-gray-500">Recommended Action</p>
              <p className="mt-2 text-lg font-semibold text-gray-900">
                {result.recommendation || result.message || 'No recommendation returned'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}