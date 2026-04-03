'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type StockoutResponse = {
  model_name: string
  prediction: number
  confidence?: number | null
}

export default function StockoutCard() {
  const [form, setForm] = useState({
    warehouse_id: 'W001',
    product_id: 'SKU001',
    current_stock: '120',
    daily_demand: '30',
    lead_time_days: '4',
    supplier_reliability_score: '0.82',
    promotion_active: '1',
    weather_impact_score: '0.4',
  })

  const [result, setResult] = useState<StockoutResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleCheck = async () => {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const data = await fetchFromBackend('/predict/stockout', {
        method: 'POST',
        body: {
          warehouse_id: form.warehouse_id,
          product_id: form.product_id,
          current_stock: Number(form.current_stock),
          daily_demand: Number(form.daily_demand),
          lead_time_days: Number(form.lead_time_days),
          supplier_reliability_score: Number(form.supplier_reliability_score),
          promotion_active: Number(form.promotion_active),
          weather_impact_score: Number(form.weather_impact_score),
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stockout check failed')
    } finally {
      setLoading(false)
    }
  }

  const daysOfCover =
    Number(form.daily_demand) > 0
      ? Number(form.current_stock) / Number(form.daily_demand)
      : 0

  const riskText = result?.prediction === 1 ? 'High Risk' : 'Low Risk'
  const actionText =
    result?.prediction === 1
      ? 'Reorder now and review lead time exposure.'
      : 'Inventory position looks stable. Continue monitoring.'

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-slate-900">Stockout Risk</h3>
        <p className="mt-1 text-sm text-slate-600">
          Check whether current stock is enough to cover demand during replenishment lead time.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Warehouse ID
          </label>
          <input
            name="warehouse_id"
            value={form.warehouse_id}
            onChange={handleChange}
            placeholder="Warehouse ID (example: W001)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Product ID
          </label>
          <input
            name="product_id"
            value={form.product_id}
            onChange={handleChange}
            placeholder="Product ID (example: SKU001)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Current Stock Units
          </label>
          <input
            name="current_stock"
            value={form.current_stock}
            onChange={handleChange}
            placeholder="Current Stock Units"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Daily Demand Units
          </label>
          <input
            name="daily_demand"
            value={form.daily_demand}
            onChange={handleChange}
            placeholder="Daily Demand Units"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Lead Time
          </label>
          <input
            name="lead_time_days"
            value={form.lead_time_days}
            onChange={handleChange}
            placeholder="Lead Time (days)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Supplier Reliability
          </label>
          <input
            name="supplier_reliability_score"
            value={form.supplier_reliability_score}
            onChange={handleChange}
            placeholder="Supplier Reliability (0 to 1)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Promotion Active
          </label>
          <select
            name="promotion_active"
            value={form.promotion_active}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option value="1">Yes</option>
            <option value="0">No</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Weather Risk Score
          </label>
          <input
            name="weather_impact_score"
            value={form.weather_impact_score}
            onChange={handleChange}
            placeholder="Weather Risk Score (0 to 1)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>
      </div>

      <button
        onClick={handleCheck}
        disabled={loading}
        className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? 'Analyzing risk...' : 'Check Stockout Risk'}
      </button>

      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : null}

      {result ? (
        <div className="mt-5 rounded-2xl bg-slate-50 p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Risk Level
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {riskText}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Days of Cover
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {daysOfCover.toFixed(2)}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Confidence
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {result.confidence != null
                  ? `${(result.confidence * 100).toFixed(1)}%`
                  : 'N/A'}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border bg-white p-4">
            <p className="text-sm font-semibold text-slate-900">
              Suggested action
            </p>
            <p className="mt-2 text-sm text-slate-600">{actionText}</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}