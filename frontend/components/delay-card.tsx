'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type DelayResponse = {
  model_name?: string
  prediction: number
  confidence?: number | null
}

export default function DelayRiskCardSimple() {
  const [form, setForm] = useState({
    distanceKm: '850',
    weatherScore: '0.4',
    trafficScore: '0.5',
    carrierScore: '0.82',
    portBusyScore: '0.3',
    routeRiskScore: '0.4',
  })

  const [result, setResult] = useState<DelayResponse | null>(null)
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

      const data = await fetchFromBackend('/predict/delay', {
        method: 'POST',
        body: {
          distance_km: Number(form.distanceKm),
          weather_risk: Number(form.weatherScore),
          traffic_risk: Number(form.trafficScore),
          carrier_reliability: Number(form.carrierScore),
          port_congestion_risk: Number(form.portBusyScore),
          route_risk: Number(form.routeRiskScore),
        },
      })

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delay prediction failed')
    } finally {
      setLoading(false)
    }
  }

  const delayText = result?.prediction === 1 ? 'Delay likely' : 'Delay not likely'
  const delayAdvice =
    result?.prediction === 1
      ? 'Consider backup planning or a safer route.'
      : 'Shipment looks stable at the moment.'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-900">Delivery Delay Prediction</h2>
        <p className="mt-1 text-sm text-slate-600">
          Predict whether a delivery may arrive late.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Distance (km)" name="distanceKm" value={form.distanceKm} onChange={handleChange} />
        <Input label="Weather Risk (0 to 1)" name="weatherScore" value={form.weatherScore} onChange={handleChange} />
        <Input label="Traffic Risk (0 to 1)" name="trafficScore" value={form.trafficScore} onChange={handleChange} />
        <Input label="Carrier Reliability (0 to 1)" name="carrierScore" value={form.carrierScore} onChange={handleChange} />
        <Input label="Port Busy Score (0 to 1)" name="portBusyScore" value={form.portBusyScore} onChange={handleChange} />
        <Input label="Route Risk (0 to 1)" name="routeRiskScore" value={form.routeRiskScore} onChange={handleChange} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Checking...' : 'Predict Delay'}
      </button>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-sm text-slate-500">Prediction</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{delayText}</p>
            </div>

            <div className="rounded-2xl bg-white p-4">
              <p className="text-sm text-slate-500">Recommendation</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{delayAdvice}</p>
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