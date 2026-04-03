'use client'

import { useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

export default function ForecastCardSimple() {
  const [form, setForm] = useState({
    locationId: '1',
    productId: 'P001',
    sellingPrice: '95',
    basePrice: '100',
    planDate: '2024-01-07',
  })

  const [result, setResult] = useState<any>(null)

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    const data = await fetchFromBackend('/predict/forecast', {
      method: 'POST',
      body: {
        location_id: form.locationId,
        product_id: form.productId,
        selling_price: Number(form.sellingPrice),
        base_price: Number(form.basePrice),
        plan_date: form.planDate,
      },
    })

    setResult(data)
  }

  return (
    <div className="card">
      <h2>Demand Prediction</h2>

      <input name="locationId" value={form.locationId} onChange={handleChange} placeholder="Location ID" />
      <input name="productId" value={form.productId} onChange={handleChange} placeholder="Product ID" />
      <input name="sellingPrice" value={form.sellingPrice} onChange={handleChange} placeholder="Selling Price" />
      <input name="basePrice" value={form.basePrice} onChange={handleChange} placeholder="Base Price" />

      <button onClick={handleSubmit}>Predict</button>

      {result && (
        <div>
          <p><b>Prediction:</b> {result.prediction}</p>
          <p><b>Level:</b> {result.demand_level}</p>
          <p><b>Advice:</b> {result.recommendation}</p>
        </div>
      )}
    </div>
  )
}