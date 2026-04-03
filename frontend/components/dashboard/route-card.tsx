'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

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
  message?: string
}

export default function RouteRecommendationCardSimple() {
  const [form, setForm] = useState({
    startLocation: 'W1',
    endLocation: 'RGN2',
    quantity: '100',
  })

  const [result, setResult] = useState<RouteResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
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
      setError(err instanceof Error ? err.message : 'Route recommendation failed')
    } finally {
      setLoading(false)
    }
  }

  const routeMessage =
    result?.route_disruption_flag === 1
      ? 'This route has some disruption risk. Use with caution.'
      : 'This route looks operational and stable.'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-900">Best Route Recommendation</h2>
        <p className="mt-1 text-sm text-slate-600">
          Get the best route suggestion using shipment quantity and locations.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Input label="Start Location" name="startLocation" value={form.startLocation} onChange={handleChange} />
        <Input label="End Location" name="endLocation" value={form.endLocation} onChange={handleChange} />
        <Input label="Quantity" name="quantity" value={form.quantity} onChange={handleChange} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Finding...' : 'Recommend Route'}
      </button>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <InfoCard title="Route ID" value={result.route_id || '-'} />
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
            <InfoCard
              title="Estimated Cost"
              value={
                result.route_cost !== undefined ? `${result.route_cost}` : '-'
              }
            />
            <InfoCard
              title="Delay Rate"
              value={
                result.avg_delay_rate !== undefined
                  ? `${(result.avg_delay_rate * 100).toFixed(1)}%`
                  : '-'
              }
            />
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            <p className="text-sm text-slate-500">Recommendation</p>
            <p className="mt-1 font-semibold text-slate-900">{routeMessage}</p>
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

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-1 font-semibold text-slate-900">{value}</p>
    </div>
  )
}