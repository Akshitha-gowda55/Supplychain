'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type StockRiskResponse = {
  model_name?: string
  prediction: number
  confidence?: number | null
}

export default function StockRiskCardSimple() {
  const [form, setForm] = useState({
    locationId: 'W001',
    itemCode: 'P001',
    availableUnits: '120',
    expectedDailySales: '30',
    refillDays: '4',
    supplierScore: '0.82',
    promoRunning: '1',
    weatherScore: '0.4',
  })

  const [result, setResult] = useState<StockRiskResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const data = await fetchFromBackend('/predict/stockout', {
        method: 'POST',
        body: {
          warehouse_id: form.locationId,
          product_id: form.itemCode,
          current_stock: Number(form.availableUnits),
          daily_demand: Number(form.expectedDailySales),
          lead_time_days: Number(form.refillDays),
          supplier_reliability_score: Number(form.supplierScore),
          promotion_active: Number(form.promoRunning),
          weather_impact_score: Number(form.weatherScore),
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Risk check failed')
    } finally {
      setLoading(false)
    }
  }

  const coverDays =
    Number(form.expectedDailySales) > 0
      ? Number(form.availableUnits) / Number(form.expectedDailySales)
      : 0

  const riskText = result?.prediction === 1 ? 'High risk' : 'Low risk'
  const actionText =
    result?.prediction === 1
      ? 'Refill stock soon to avoid shortage.'
      : 'Current stock is acceptable for now.'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-900">Stock Risk Check</h2>
        <p className="mt-1 text-sm text-slate-600">
          Check whether current stock may run out soon.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Location ID" name="locationId" value={form.locationId} onChange={handleChange} />
        <Input label="Item Code" name="itemCode" value={form.itemCode} onChange={handleChange} />
        <Input label="Available Units" name="availableUnits" value={form.availableUnits} onChange={handleChange} />
        <Input label="Expected Daily Sales" name="expectedDailySales" value={form.expectedDailySales} onChange={handleChange} />
        <Input label="Refill Time (Days)" name="refillDays" value={form.refillDays} onChange={handleChange} />
        <Input label="Supplier Reliability (0 to 1)" name="supplierScore" value={form.supplierScore} onChange={handleChange} />
        <Select
          label="Promotion Running"
          name="promoRunning"
          value={form.promoRunning}
          onChange={handleChange}
          options={[
            { label: 'Yes', value: '1' },
            { label: 'No', value: '0' },
          ]}
        />
        <Input label="Weather Impact (0 to 1)" name="weatherScore" value={form.weatherScore} onChange={handleChange} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Checking...' : 'Check Risk'}
      </button>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-sm text-slate-500">Risk Result</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{riskText}</p>
            </div>

            <div className="rounded-2xl bg-white p-4">
              <p className="text-sm text-slate-500">Stock Cover</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {coverDays.toFixed(1)} days
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4">
              <p className="text-sm text-slate-500">Action</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{actionText}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function Input({
  label,
  name,
  value,
  onChange,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <input
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900"
      />
    </div>
  )
}

function Select({
  label,
  name,
  value,
  onChange,
  options,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { label: string; value: string }[]
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}