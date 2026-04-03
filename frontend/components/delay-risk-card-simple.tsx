'use client'

import { useMemo, useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

const SUPPLIERS = [
  { label: 'Bosch Supplier Hub', value: 'S1' },
  { label: 'Continental Supplier Hub', value: 'S2' },
  { label: 'ZF Components Partner', value: 'S3' },
]

const WAREHOUSES = [
  { label: 'Chennai Warehouse', value: 'W1' },
  { label: 'Pune Warehouse', value: 'W2' },
  { label: 'Bangalore Warehouse', value: 'W3' },
]

const SHIPPING_METHODS = [
  { label: 'Road', value: 'Road' },
  { label: 'Rail', value: 'Rail' },
  { label: 'Air', value: 'Air' },
  { label: 'Sea', value: 'Sea' },
]

const PRIORITIES = [
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
]

type DelayResponse = {
  prediction: number
  risk_label: string
  recommendation: string
}

export default function DelayRiskCardPremium() {
  const [form, setForm] = useState({
    supplierId: 'S1',
    warehouseId: 'W1',
    quantity: '100',
    distanceKm: '850',
    shippingMethod: 'Road',
    priorityLevel: 'Medium',
  })

  const [result, setResult] = useState<DelayResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const supplierLabel = useMemo(
    () => SUPPLIERS.find((p) => p.value === form.supplierId)?.label || form.supplierId,
    [form.supplierId]
  )

  const warehouseLabel = useMemo(
    () => WAREHOUSES.find((p) => p.value === form.warehouseId)?.label || form.warehouseId,
    [form.warehouseId]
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

      const data = await fetchFromBackend('/predict/delay', {
        method: 'POST',
        body: {
          supplier_id: form.supplierId,
          warehouse_id: form.warehouseId,
          quantity: Number(form.quantity),
          distance_km: Number(form.distanceKm),
          shipping_method: form.shippingMethod,
          priority_level: form.priorityLevel,
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check delay risk')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Delivery Delay Risk</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Estimate whether a shipment is likely to arrive late based on supplier, warehouse, route distance, and shipping context.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <SelectField label="Supplier" name="supplierId" value={form.supplierId} onChange={handleChange} options={SUPPLIERS} />
        <SelectField label="Warehouse" name="warehouseId" value={form.warehouseId} onChange={handleChange} options={WAREHOUSES} />
        <InputField label="Order Quantity" name="quantity" value={form.quantity} onChange={handleChange} />
        <InputField label="Shipping Distance (km)" name="distanceKm" value={form.distanceKm} onChange={handleChange} />
        <SelectField label="Shipping Method" name="shippingMethod" value={form.shippingMethod} onChange={handleChange} options={SHIPPING_METHODS} />
        <SelectField label="Priority Level" name="priorityLevel" value={form.priorityLevel} onChange={handleChange} options={PRIORITIES} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Processing...' : 'Predict Delay Risk'}
      </button>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      {result ? (
        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <h3 className="text-base font-semibold text-slate-900">Risk Summary</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <InfoCard title="Supplier" value={supplierLabel} />
            <InfoCard title="Warehouse" value={warehouseLabel} />
            <InfoCard title="Shipment Method" value={form.shippingMethod} />
            <InfoCard title="Delay Status" value={result.risk_label} />
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Recommended Action</p>
            <p className="mt-1 font-semibold text-slate-900">{result.recommendation}</p>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Why this was suggested</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              The prediction uses pretrained historical shipment behavior, supplier consistency, route distance, and operational shipment context to estimate future delivery reliability.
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