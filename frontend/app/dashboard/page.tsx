'use client'

import DemandForecastCard from '@/components/forecast-card'
import InventoryRiskCard from '@/components/risk-card'
import DelayRiskCardPremium from '@/components/delay-risk-card-simple'
import RouteRecommendationCardPremium from '@/components/route-recommendation-card-simple'

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto max-w-7xl px-6 py-8">
       

        <div className="grid gap-6 xl:grid-cols-2">
          <DemandForecastCard />
          <InventoryRiskCard />
          <DelayRiskCardPremium />
          <RouteRecommendationCardPremium />
        </div>
      </section>
    </main>
  )
}

function MetricCard({
  title,
  value,
  note,
}: {
  title: string
  value: string
  note: string
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-xs leading-5 text-slate-600">{note}</p>
    </div>
  )
}

function FlowStep({
  number,
  title,
  text,
}: {
  number: string
  title: string
  text: string
}) {
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
        {number}
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-300">{text}</p>
      </div>
    </div>
  )
}