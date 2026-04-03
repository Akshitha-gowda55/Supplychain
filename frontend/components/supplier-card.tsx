'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type SupplierResponse = {
  supplier_id?: string
  risk_level?: string
  score?: number
  risk_score?: number
  recommendation?: string
  recommended_action?: string
  message?: string
  reliability_score?: number
  cost_score?: number
  lead_time_score?: number
}

export default function SupplierCard() {
  const [supplierId, setSupplierId] = useState('S2')
  const [result, setResult] = useState<SupplierResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCheckSupplier() {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const data = await fetchFromBackend(
        `/supplier/risk?supplier_id=${encodeURIComponent(supplierId)}`
      )

      setResult(data)
    } catch (err) {
      setError('Failed to fetch supplier risk')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function getRiskBadgeClass(riskLevel?: string) {
    if (riskLevel === 'High' || riskLevel === 'Critical') return 'bg-red-100 text-red-700'
    if (riskLevel === 'Medium') return 'bg-yellow-100 text-yellow-700'
    if (riskLevel === 'Low') return 'bg-green-100 text-green-700'
    return 'bg-gray-100 text-gray-700'
  }

  return (
    <section className="mb-10">
      <div className="rounded-2xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Supplier Risk Check
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Supplier ID
            </label>
            <input
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 outline-none"
              placeholder="S2"
            />
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              onClick={handleCheckSupplier}
              disabled={loading}
              className="w-full rounded-xl bg-black px-5 py-3 text-white disabled:opacity-50 md:w-auto"
            >
              {loading ? 'Checking...' : 'Check Supplier Risk'}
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
              <p className="text-sm text-gray-500">Supplier ID</p>
              <p className="mt-1 text-lg font-semibold">
                {result.supplier_id || supplierId}
              </p>
            </div>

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
                {result.score ?? result.risk_score ?? 'N/A'}
              </p>
            </div>

            <div className="rounded-xl border p-4">
              <p className="text-sm text-gray-500">Reliability Score</p>
              <p className="mt-1 text-lg font-semibold">
                {result.reliability_score ?? 'N/A'}
              </p>
            </div>

            <div className="rounded-xl border p-4">
              <p className="text-sm text-gray-500">Cost Score</p>
              <p className="mt-1 text-lg font-semibold">
                {result.cost_score ?? 'N/A'}
              </p>
            </div>

            <div className="rounded-xl border p-4">
              <p className="text-sm text-gray-500">Lead Time Score</p>
              <p className="mt-1 text-lg font-semibold">
                {result.lead_time_score ?? 'N/A'}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 md:col-span-2">
              <p className="text-sm text-gray-500">Recommendation</p>
              <p className="mt-2 text-lg font-semibold text-gray-900">
                {result.recommendation ||
                  result.recommended_action ||
                  result.message ||
                  'Use suppliers with lower disruption and delay risk.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}