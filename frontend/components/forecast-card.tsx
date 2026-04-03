'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type ForecastResponse = {
  model_name: string
  prediction: number
  confidence?: number | null
}

export default function ForecastCard() {
  const [form, setForm] = useState({
    store_id: '1',
    sku_id: '11',
    total_price: '95',
    base_price: '100',
    is_featured_sku: '1',
    is_display_sku: '0',
    week: '2024-01-07',
  })

  const [result, setResult] = useState<ForecastResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handlePredict = async () => {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const data = await fetchFromBackend('/predict/forecast', {
        method: 'POST',
        body: {
          store_id: form.store_id,
          sku_id: form.sku_id,
          total_price: Number(form.total_price),
          base_price: Number(form.base_price),
          is_featured_sku: Number(form.is_featured_sku),
          is_display_sku: Number(form.is_display_sku),
          week: form.week,
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demand forecast failed')
    } finally {
      setLoading(false)
    }
  }

  const predictedDemand = result?.prediction ?? 0

  const demandBand =
    predictedDemand > 200 ? 'High Demand' :
    predictedDemand > 100 ? 'Moderate Demand' :
    'Low Demand'

  const recommendation =
    predictedDemand > 200
      ? 'Increase replenishment and monitor stock closely.'
      : predictedDemand > 100
      ? 'Maintain safety stock and watch sales movement.'
      : 'Avoid overstocking and review reorder quantity.'

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-slate-900">Demand Forecast</h3>
        <p className="mt-1 text-sm text-slate-600">
          Enter store, product, and pricing inputs to estimate expected demand.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Store ID
          </label>
          <input
            name="store_id"
            value={form.store_id}
            onChange={handleChange}
            placeholder="Store ID (example: 1)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Product SKU
          </label>
          <input
            name="sku_id"
            value={form.sku_id}
            onChange={handleChange}
            placeholder="Product SKU (example: 11)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Selling Price
          </label>
          <input
            name="total_price"
            value={form.total_price}
            onChange={handleChange}
            placeholder="Selling Price"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Base Price
          </label>
          <input
            name="base_price"
            value={form.base_price}
            onChange={handleChange}
            placeholder="Base Price"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Featured Product
          </label>
          <select
            name="is_featured_sku"
            value={form.is_featured_sku}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option value="1">Yes</option>
            <option value="0">No</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Display Promotion
          </label>
          <select
            name="is_display_sku"
            value={form.is_display_sku}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option value="1">Yes</option>
            <option value="0">No</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Planning Week
          </label>
          <input
            name="week"
            value={form.week}
            onChange={handleChange}
            placeholder="Planning Week (YYYY-MM-DD)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>
      </div>

      <button
        onClick={handlePredict}
        disabled={loading}
        className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? 'Running forecast...' : 'Predict Demand'}
      </button>

      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : null}

      {result ? (
        <div className="mt-5 rounded-2xl bg-slate-50 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Predicted Demand
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {result.prediction.toFixed(2)}
              </p>
              <p className="mt-1 text-sm text-slate-600">units</p>
            </div>

            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Demand Level
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {demandBand}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border bg-white p-4">
            <p className="text-sm font-semibold text-slate-900">
              Suggested action
            </p>
            <p className="mt-2 text-sm text-slate-600">{recommendation}</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}