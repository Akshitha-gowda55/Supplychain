'use client'

type SummaryResponse = {
  total_orders: number
  delayed_orders: number
  average_lead_time: number
  total_cost: number
  total_co2: number
}

type Props = {
  summary: SummaryResponse | null
}

export default function KpiInsightCard({ summary }: Props) {
  if (!summary) return null

  const delayRate =
    summary.total_orders > 0
      ? ((summary.delayed_orders / summary.total_orders) * 100).toFixed(1)
      : '0.0'

  let healthStatus = 'Healthy'
  let recommendation = 'Maintain current routing and inventory strategy.'

  if (summary.delayed_orders > 20) {
    healthStatus = 'Attention Needed'
    recommendation =
      'Review delayed lanes, increase safety stock for critical SKUs, and prioritize urgent shipments.'
  }

  if (summary.average_lead_time > 5) {
    healthStatus = 'At Risk'
    recommendation =
      'Lead time is increasing. Rebalance inventory and consider alternate carriers or routes.'
  }

  return (
    <section className="mb-10">
      <div className="rounded-2xl border bg-white p-6 shadow">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">KPI Insight</h2>
          <span className="rounded-full bg-black px-3 py-1 text-sm text-white">
            {healthStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Delay Rate</p>
            <p className="mt-1 text-2xl font-bold">{delayRate}%</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Average Lead Time</p>
            <p className="mt-1 text-2xl font-bold">
              {summary.average_lead_time} days
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">CO₂ Footprint</p>
            <p className="mt-1 text-2xl font-bold">{summary.total_co2} kg</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-blue-50 p-4">
          <p className="text-sm text-gray-500">Today’s Recommendation</p>
          <p className="mt-2 font-medium text-gray-900">{recommendation}</p>
        </div>
      </div>
    </section>
  )
}