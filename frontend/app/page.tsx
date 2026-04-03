import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-20">
      <div className="mx-auto max-w-5xl text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
          AI-Enhanced Logistics and Supply Chain Optimization
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
          SmartFlow AI
        </h1>

        <p className="mx-auto mt-6 max-w-3xl text-lg text-gray-600">
          Predict disruptions, analyze supplier and inventory risk, optimize routes,
          and improve logistics decisions with one unified dashboard.
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/dashboard"
            className="rounded-xl bg-black px-6 py-3 text-white"
          >
            Open Dashboard
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-lg font-semibold">Forecasting</h2>
            <p className="mt-2 text-sm text-gray-600">
              Predict next-week demand by SKU and region.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-lg font-semibold">Optimization</h2>
            <p className="mt-2 text-sm text-gray-600">
              Recommend better logistics routes based on time, cost, and CO₂.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-lg font-semibold">Risk Intelligence</h2>
            <p className="mt-2 text-sm text-gray-600">
              Detect supplier, inventory, and disruption risks before they escalate.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}