'use client'

import { useEffect, useState } from 'react'

type ExplanationResponse = {
  module: string
  target_id: string
  title: string
  explanation: string
}

type Props = {
  module: string
  targetId: string
}

export default function ExplanationCard({ module, targetId }: Props) {
  const [data, setData] = useState<ExplanationResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadExplanation() {
      try {
        const res = await fetch(
          `http://localhost:8000/explain?module=${module}&target_id=${targetId}`
        )
        const json = await res.json()
        setData(json)
      } catch (error) {
        console.error('Failed to load explanation', error)
      } finally {
        setLoading(false)
      }
    }

    loadExplanation()
  }, [module, targetId])

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Loading explanation...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-red-500">Failed to load explanation.</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-gray-900">{data.title}</h3>
      <p className="mt-2 text-sm leading-6 text-gray-600">{data.explanation}</p>
    </div>
  )
}