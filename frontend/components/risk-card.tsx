'use client'

import { useMemo, useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

const PRODUCTS = [
  { label: 'Brake Pad', value: 'P001' },
  { label: 'Clutch Plate', value: 'P002' },
  { label: 'Gear Assembly', value: 'P003' },
]

const WAREHOUSES = [
  { label: 'Chennai Warehouse', value: 'W1' },
  { label: 'Pune Warehouse', value: 'W2' },
  { label: 'Bangalore Warehouse', value: 'W3' },
]

type StockResponse = {
  prediction: number
  risk_label: string
  days_left: number
  recommendation: string
}

export default function InventoryRiskCard() {
  const [form, setForm] = useState({
    locationId: 'W1',
    productId: 'P001',
    availableUnits: '120',
    expectedDailySales: '30',
    refillDays: '4',
  })

  const [result, setResult] = useState<StockResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const productLabel = useMemo(
    () => PRODUCTS.find((p) => p.value === form.productId)?.label || form.productId,
    [form.productId]
  )

  const warehouseLabel = useMemo(
    () => WAREHOUSES.find((p) => p.value === form.locationId)?.label || form.locationId,
    [form.locationId]
  )

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit() {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const data = await fetchFromBackend('/predict/stockout', {
        method: 'POST',
        body: {
          location_id: form.locationId,
          product_id: form.productId,
          available_units: Number(form.availableUnits),
          expected_daily_sales: Number(form.expectedDailySales),
          refill_days: Number(form.refillDays),
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check stock risk')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Inventory Refill Risk</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Predict whether inventory may run low soon based on current stock, daily movement, and refill time.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <SelectField label="Product" name="productId" value={form.productId} onChange={handleChange} options={PRODUCTS} />
        <SelectField label="Warehouse" name="locationId" value={form.locationId} onChange={handleChange} options={WAREHOUSES} />
        <InputField label="Current Stock" name="availableUnits" value={form.availableUnits} onChange={handleChange} />
        <InputField label="Average Daily Sales" name="expectedDailySales" value={form.expectedDailySales} onChange={handleChange} />
        <InputField label="Refill Lead Time (days)" name="refillDays" value={form.refillDays} onChange={handleChange} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Processing...' : 'Assess Inventory Risk'}
      </button>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      {result ? (
        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <h3 className="text-base font-semibold text-slate-900">Risk Summary</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <InfoCard title="Product" value={productLabel} />
            <InfoCard title="Warehouse" value={warehouseLabel} />
            <InfoCard title="Risk Level" value={result.risk_label} />
            <InfoCard title="Estimated Stock Cover" value={`${result.days_left} days`} />
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Recommended Action</p>
            <p className="mt-1 font-semibold text-slate-900">{result.recommendation}</p>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Why this was suggested</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              The system compared current inventory against expected daily movement and refill lead time to estimate how soon this product may face shortage risk.
            </p>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function InputField({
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

function SelectField({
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
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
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

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-1 font-semibold text-slate-900">{value}</p>
    </div>
  )
}