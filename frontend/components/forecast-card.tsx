'use client'

import { useMemo, useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

const PRODUCTS = [
  { label: 'Brake Pad', value: 'P001' },
  { label: 'Clutch Plate', value: 'P002' },
  { label: 'Gear Assembly', value: 'P003' },
]

const LOCATIONS = [
  { label: 'Chennai Plant', value: '1' },
  { label: 'Bangalore Distribution Hub', value: '2' },
  { label: 'Pune Warehouse', value: '3' },
]

type ForecastResponse = {
  prediction: number
  demand_level: string
  recommendation: string
}

export default function DemandForecastCard() {
  const [form, setForm] = useState({
    locationId: '1',
    productId: 'P001',
    sellingPrice: '95',
    basePrice: '100',
    planDate: '2024-01-07',
    featured: '0',
    displayPromo: '0',
  })

  const [result, setResult] = useState<ForecastResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const productLabel = useMemo(
    () => PRODUCTS.find((p) => p.value === form.productId)?.label || form.productId,
    [form.productId]
  )

  const locationLabel = useMemo(
    () => LOCATIONS.find((p) => p.value === form.locationId)?.label || form.locationId,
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

      const data = await fetchFromBackend('/predict/forecast', {
        method: 'POST',
        body: {
          location_id: form.locationId,
          product_id: form.productId,
          selling_price: Number(form.sellingPrice),
          base_price: Number(form.basePrice),
          plan_date: form.planDate,
          featured: Number(form.featured),
          display_promo: Number(form.displayPromo),
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate forecast')
    } finally {
      setLoading(false)
    }
  }

  return (
    <CardShell
      title="Demand Forecast"
      subtitle="Predict future product demand from historical sales patterns and pricing context."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Product"
          name="productId"
          value={form.productId}
          onChange={handleChange}
          options={PRODUCTS}
        />
        <SelectField
          label="Destination / Plant"
          name="locationId"
          value={form.locationId}
          onChange={handleChange}
          options={LOCATIONS}
        />
        <InputField
          label="Selling Price"
          name="sellingPrice"
          value={form.sellingPrice}
          onChange={handleChange}
        />
        <InputField
          label="Regular Price"
          name="basePrice"
          value={form.basePrice}
          onChange={handleChange}
        />
        <InputField
          label="Planned Date"
          name="planDate"
          value={form.planDate}
          onChange={handleChange}
          type="date"
        />
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="Featured"
            name="featured"
            value={form.featured}
            onChange={handleChange}
            options={[
              { label: 'No', value: '0' },
              { label: 'Yes', value: '1' },
            ]}
          />
          <SelectField
            label="Promotion"
            name="displayPromo"
            value={form.displayPromo}
            onChange={handleChange}
            options={[
              { label: 'No', value: '0' },
              { label: 'Yes', value: '1' },
            ]}
          />
        </div>
      </div>

      <ActionButton onClick={handleSubmit} loading={loading} text="Generate Forecast" />

      {error ? <ErrorText text={error} /> : null}

      {result ? (
        <ResultPanel
          heading="Prediction Summary"
          items={[
            { label: 'Product', value: productLabel },
            { label: 'Location', value: locationLabel },
            { label: 'Forecasted Demand', value: `${Number(result.prediction).toFixed(0)} units` },
            { label: 'Demand Level', value: result.demand_level },
          ]}
          recommendation={result.recommendation}
          reason="The system used pretrained historical demand patterns, pricing signals, and product-location context to estimate the next expected demand level."
        />
      ) : null}
    </CardShell>
  )
}

function CardShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">{subtitle}</p>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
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

function ActionButton({
  onClick,
  loading,
  text,
}: {
  onClick: () => void
  loading: boolean
  text: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? 'Processing...' : text}
    </button>
  )
}

function ErrorText({ text }: { text: string }) {
  return <p className="mt-4 text-sm text-red-600">{text}</p>
}

function ResultPanel({
  heading,
  items,
  recommendation,
  reason,
}: {
  heading: string
  items: { label: string; value: string }[]
  recommendation: string
  reason: string
}) {
  return (
    <div className="mt-6 rounded-3xl bg-slate-50 p-5">
      <h3 className="text-base font-semibold text-slate-900">{heading}</h3>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-1 font-semibold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4">
        <p className="text-sm text-slate-500">Recommended Action</p>
        <p className="mt-1 font-semibold text-slate-900">{recommendation}</p>
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4">
        <p className="text-sm text-slate-500">Why this was suggested</p>
        <p className="mt-1 text-sm leading-6 text-slate-700">{reason}</p>
      </div>
    </div>
  )
}