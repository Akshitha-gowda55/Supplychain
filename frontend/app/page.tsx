import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="mb-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-sm font-semibold text-blue-700">
              AI-powered logistics assistant
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-6xl">
              SmartFlow AI
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              A simple dashboard for planning deliveries, checking stock risk,
              predicting delays, and getting the best route recommendation using
              trained AI models.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/dashboard"
                className="rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                Open Dashboard
              </Link>

              <a
                href="#features"
                className="rounded-2xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                View Features
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900">
              What this system gives you
            </h2>

            <div className="mt-6 grid gap-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">Demand Prediction</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Predict expected item demand at a location.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">Stock Risk Check</h3>
                <p className="mt-1 text-sm text-slate-600">
                  See whether available units may run out soon.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">Delay Prediction</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Estimate whether a shipment may arrive late.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">Best Route</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Recommend a route balancing time, cost, and reliability.
                </p>
              </div>
            </div>
          </div>
        </div>

        <section id="features" className="mt-20">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 text-3xl">📈</div>
              <h3 className="text-lg font-semibold text-slate-900">Demand Prediction</h3>
              <p className="mt-2 text-sm text-slate-600">
                Helps planners know how much stock may be needed.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 text-3xl">📦</div>
              <h3 className="text-lg font-semibold text-slate-900">Stock Risk Check</h3>
              <p className="mt-2 text-sm text-slate-600">
                Warns users before item shortage happens.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 text-3xl">⏱️</div>
              <h3 className="text-lg font-semibold text-slate-900">Delay Prediction</h3>
              <p className="mt-2 text-sm text-slate-600">
                Gives early warning of possible late delivery.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 text-3xl">🛣️</div>
              <h3 className="text-lg font-semibold text-slate-900">Best Route</h3>
              <p className="mt-2 text-sm text-slate-600">
                Suggests the most suitable route for the shipment.
              </p>
            </div>
          </div>
        </section>
      </section>
    </main>
  )
}