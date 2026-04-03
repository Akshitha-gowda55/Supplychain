'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type DelayResponse = {
  model_name: string
  prediction: number
  confidence?: number | null
}

export default function DelayCard() {
  const [form, setForm] = useState({
    supplier_id: 'S001',
    warehouse_id: 'W001',
    order_quantity: '200',
    shipping_distance_km: '480',
    shipping_method: 'Road',
    supplier_reliability_score: '0.78',
    warehouse_inventory_level: '500',
    weather_condition: 'Rain',
    traffic_level: 'High',
    processing_time_days: '3',
    priority_level: 'High',
  })

  const [result, setResult] = useState<DelayResponse | null>(null)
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

      const data = await fetchFromBackend('/predict/delay', {
        method: 'POST',
        body: {
          supplier_id: form.supplier_id,
          warehouse_id: form.warehouse_id,
          order_quantity: Number(form.order_quantity),
          shipping_distance_km: Number(form.shipping_distance_km),
          shipping_method: form.shipping_method,
          supplier_reliability_score: Number(form.supplier_reliability_score),
          warehouse_inventory_level: Number(form.warehouse_inventory_level),
          weather_condition: form.weather_condition,
          traffic_level: form.traffic_level,
          processing_time_days: Number(form.processing_time_days),
          priority_level: form.priority_level,
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delay analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const riskText =
    result?.prediction === 1 ? 'Likely Delayed' : 'Likely On Time'

  const actionText =
    result?.prediction === 1
      ? 'Consider alternate routing, faster mode, or priority handling.'
      : 'Shipment profile looks stable for the current operating conditions.'

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-slate-900">Delay Risk</h3>
        <p className="mt-1 text-sm text-slate-600">
          Estimate whether an order is likely to be delayed before dispatch.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Supplier ID
          </label>
          <input
            name="supplier_id"
            value={form.supplier_id}
            onChange={handleChange}
            placeholder="Supplier ID (example: S001)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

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
            Order Quantity
          </label>
          <input
            name="order_quantity"
            value={form.order_quantity}
            onChange={handleChange}
            placeholder="Order Quantity"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Distance
          </label>
          <input
            name="shipping_distance_km"
            value={form.shipping_distance_km}
            onChange={handleChange}
            placeholder="Distance in KM"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Shipping Method
          </label>
          <select
            name="shipping_method"
            value={form.shipping_method}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option>Road</option>
            <option>Rail</option>
            <option>Air</option>
            <option>Sea</option>
          </select>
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
            Warehouse Inventory
          </label>
          <input
            name="warehouse_inventory_level"
            value={form.warehouse_inventory_level}
            onChange={handleChange}
            placeholder="Warehouse Inventory Level"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Weather
          </label>
          <select
            name="weather_condition"
            value={form.weather_condition}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option>Clear</option>
            <option>Rain</option>
            <option>Storm</option>
            <option>Fog</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Traffic
          </label>
          <select
            name="traffic_level"
            value={form.traffic_level}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Processing Time
          </label>
          <input
            name="processing_time_days"
            value={form.processing_time_days}
            onChange={handleChange}
            placeholder="Processing Time (days)"
            className="w-full rounded-xl border px-4 py-2.5"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Priority Level
          </label>
          <select
            name="priority_level"
            value={form.priority_level}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-2.5"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
      </div>

      <button
        onClick={handleCheck}
        disabled={loading}
        className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? 'Analyzing delay...' : 'Check Delay Risk'}
      </button>

      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : null}

      {result ? (
        <div className="mt-5 rounded-2xl bg-slate-50 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Delay Outlook
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-900">
                {riskText}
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