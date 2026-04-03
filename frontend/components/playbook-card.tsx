'use client'

import { useEffect, useState } from 'react'
import { fetchFromBackend } from '@/lib/api'

type PlaybookResponse = {
  playbook_title: string
  urgency: string
  priority_actions: string[]
  expected_impact: {
    service_level_recovery: string
    delay_reduction: string
  }
}

type Props = {
  disruptionType: string
}

export default function PlaybookCard({ disruptionType }: Props) {
  const [data, setData] = useState<PlaybookResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadPlaybook() {
      try {
        const json = await fetchFromBackend(
          `/playbook?disruption_type=${disruptionType}`
        )
        setData(json)
      } catch (error) {
        console.error('Failed to load playbook', error)
      } finally {
        setLoading(false)
      }
    }

    loadPlaybook()
  }, [disruptionType])

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900">Executive Playbook</h3>
        <p className="mt-2 text-sm text-gray-500">Loading playbook...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900">Executive Playbook</h3>
        <p className="mt-2 text-sm text-red-500">Failed to load playbook.</p>
      </div>
    )
  }

  const urgencyClass =
    data.urgency === 'Critical'
      ? 'bg-red-100 text-red-700'
      : data.urgency === 'High'
      ? 'bg-orange-100 text-orange-700'
      : data.urgency === 'Medium'
      ? 'bg-yellow-100 text-yellow-700'
      : 'bg-green-100 text-green-700'

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{data.playbook_title}</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${urgencyClass}`}>
          {data.urgency}
        </span>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700">Priority Actions</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-gray-600">
          {data.priority_actions.map((action, index) => (
            <li key={index}>{action}</li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs text-gray-500">Service Level Recovery</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {data.expected_impact.service_level_recovery}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs text-gray-500">Delay Reduction</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {data.expected_impact.delay_reduction}
          </p>
        </div>
      </div>
    </div>
  )
}