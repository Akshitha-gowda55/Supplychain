'use client'

import ForecastCard from '@/components/forecast-card'
import StockoutCard from '@/components/dashboard/stockout-card'
import DelayCard from '@/components/delay-card'
import OptimizeCard from '@/components/optimize-card'

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-8 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              SmartFlow AI Control Tower
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Logistics Decision Copilot
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 md:text-base">
              Enter operational details below to predict demand, detect stockout
              and delay risk, and get the best route recommendation. This
              dashboard is designed for planners, warehouse teams, and supply
              chain managers.
            </p>
          </div>
        </section>

        <section className="mb-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Step 1
            </p>
            <h2 className="mt-2 text-base font-semibold text-slate-900">
              Enter business inputs
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Fill warehouse, product, supplier, shipment, or routing details.
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Step 2
            </p>
            <h2 className="mt-2 text-base font-semibold text-slate-900">
              Run AI analysis
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Models estimate demand, stockout risk, and delay probability.
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Step 3
            </p>
            <h2 className="mt-2 text-base font-semibold text-slate-900">
              Compare route options
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Optimization recommends distance, ETA, and CO₂-aware routing.
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Step 4
            </p>
            <h2 className="mt-2 text-base font-semibold text-slate-900">
              Take action
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Use outputs to reorder, reprioritize, reroute, or escalate.
            </p>
          </div>
        </section>

        <section className="mb-8 rounded-3xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            Planner Guidance
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Demand Forecast
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Use this when you want to estimate expected product demand for a
                given store and week.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Stockout Risk
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Use this to check whether current stock can cover expected
                demand and lead time.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Delay Risk
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Use this before dispatch to estimate whether an order is likely
                to be delayed.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Route Optimizer
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Use this to find the best route between a source warehouse and
                destination region.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-4">
          <h2 className="text-2xl font-semibold text-slate-900">
            Live Decision Workspace
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Fill the cards below with real shipment or planning inputs. Each
            card returns an AI-driven business recommendation.
          </p>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <ForecastCard />
          <StockoutCard />
          <DelayCard />
          <OptimizeCard />
        </section>

        <section className="mt-8 rounded-3xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            How to use this dashboard
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border p-4">
              <p className="text-sm font-semibold text-slate-900">
                Source Warehouse
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Enter the dispatch location code, such as <span className="font-medium">W1</span>.
              </p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm font-semibold text-slate-900">
                Destination Region
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Enter the target delivery region code, such as <span className="font-medium">RGN2</span>.
              </p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm font-semibold text-slate-900">
                Product / SKU
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Enter the product identifier used by your planning system, such
                as <span className="font-medium">SKU001</span>.
              </p>
            </div>

            <div className="rounded-2xl border p-4">
              <p className="text-sm font-semibold text-slate-900">
                Supplier / Warehouse IDs
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Use the IDs configured in your sample or company data, such as
                <span className="font-medium"> S001</span> and <span className="font-medium">W001</span>.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}