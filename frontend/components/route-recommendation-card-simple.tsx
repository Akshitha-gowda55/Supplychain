'use client'

import { useMemo, useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

const LOCATIONS = [
  { label: 'Chennai Warehouse', value: 'W1' },
  { label: 'Pune Warehouse', value: 'W2' },
  { label: 'Bangalore Region Hub', value: 'RGN2' },
  { label: 'Hyderabad Region Hub', value: 'RGN3' },
]

type RouteResponse = {
  route_id?: string
  carrier_id?: string
  carrier_name?: string
  transport_mode?: string
  transit_time_days?: number
  route_cost?: number
  co2_emission?: number
  avg_delay_rate?: number
  route_disruption_flag?: number
  score?: number
}

export default function RouteRecommendationCardPremium() {
  const [form, setForm] = useState({
    startLocation: 'W1',
    endLocation: 'RGN2',
    quantity: '100',
  })

  const [result, setResult] = useState<RouteResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sourceLabel = useMemo(
    () => LOCATIONS.find((p) => p.value === form.startLocation)?.label || form.startLocation,
    [form.startLocation]
  )

  const destinationLabel = useMemo(
    () => LOCATIONS.find((p) => p.value === form.endLocation)?.label || form.endLocation,
    [form.endLocation]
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

      const query = `/optimize/route?source_id=${encodeURIComponent(
        form.startLocation
      )}&destination_id=${encodeURIComponent(
        form.endLocation
      )}&quantity=${encodeURIComponent(form.quantity)}`

      const data = await fetchFromBackend(query)
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to recommend route')
    } finally {
      setLoading(false)
    }
  }

  const backupText =
    result?.route_disruption_flag === 1
      ? 'This route has some disruption risk. Keep a backup plan ready.'
      : 'This route looks stable based on current operational indicators.'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Best Route Recommendation</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Recommend the most suitable route for the shipment by balancing transit time, cost, and operational reliability.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <SelectField label="Start Location" name="startLocation" value={form.startLocation} onChange={handleChange} options={LOCATIONS} />
        <SelectField label="End Location" name="endLocation" value={form.endLocation} onChange={handleChange} options={LOCATIONS} />
        <InputField label="Shipment Quantity" name="quantity" value={form.quantity} onChange={handleChange} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Processing...' : 'Recommend Best Route'}
      </button>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      {result ? (
        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <h3 className="text-base font-semibold text-slate-900">Route Summary</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <InfoCard title="From" value={sourceLabel} />
            <InfoCard title="To" value={destinationLabel} />
            <InfoCard title="Suggested Route" value={result.route_id || '-'} />
            <InfoCard title="Carrier" value={result.carrier_name || result.carrier_id || '-'} />
            <InfoCard title="Transport Mode" value={result.transport_mode || '-'} />
            <InfoCard
              title="Transit Time"
              value={
                result.transit_time_days !== undefined
                  ? `${result.transit_time_days} days`
                  : '-'
              }
            />
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Recommended Action</p>
            <p className="mt-1 font-semibold text-slate-900">
              Use the suggested route as the primary shipment path for this order.
            </p>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Why this was suggested</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              The optimizer selected the route with the best balance of time, cost, and reliability for the requested shipment quantity and destination pair.
            </p>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Operational Note</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">{backupText}</p>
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