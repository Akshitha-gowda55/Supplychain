'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

export default function StockRiskCardSimple() {
  const [form, setForm] = useState({
    locationId: 'W1',
    productId: 'P001',
    availableUnits: '120',
    expectedDailySales: '30',
    refillDays: '4',
  })

  const [result, setResult] = useState<any>(null)

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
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
  }

  return (
    <div className="card">
      <h2>Stock Risk</h2>

      <input name="locationId" value={form.locationId} onChange={handleChange} placeholder="Location ID" />
      <input name="productId" value={form.productId} onChange={handleChange} placeholder="Product ID" />
      <input name="availableUnits" value={form.availableUnits} onChange={handleChange} placeholder="Available Units" />
      <input name="expectedDailySales" value={form.expectedDailySales} onChange={handleChange} placeholder="Daily Sales" />

      <button onClick={handleSubmit}>Check Risk</button>

      {result && (
        <div>
          <p><b>Risk:</b> {result.risk_label}</p>
          <p><b>Days Left:</b> {result.days_left}</p>
          <p><b>Advice:</b> {result.recommendation}</p>
        </div>
      )}
    </div>
  )
}