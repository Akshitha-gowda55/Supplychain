// frontend/components/status-chart.tsx

'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type Shipment = {
  id: number
  origin: string
  destination: string
  status: string
  lead_time: number
  cost: number
}

type Props = {
  shipments: Shipment[]
}

export default function StatusChart({ shipments }: Props) {
  const statusCountMap: Record<string, number> = {}

  shipments.forEach((shipment) => {
    const status = shipment.status || 'Unknown'
    statusCountMap[status] = (statusCountMap[status] || 0) + 1
  })

  const chartData = Object.entries(statusCountMap).map(([status, count]) => ({
    status,
    count,
  }))

  return (
    <div className="rounded-2xl bg-white p-6 shadow">
      <h2 className="mb-4 text-xl font-semibold text-gray-800">
        Shipment Status Overview
      </h2>

      <div className="h-[320px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}