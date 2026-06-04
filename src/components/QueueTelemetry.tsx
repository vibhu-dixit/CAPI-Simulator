"use client"

import { useEffect, useState } from 'react'

type QueueRow = {
  id: number
  event_id: string
  status: string
  created_at: string
  updated_at: string
}

type QueuePayload = {
  counts: Record<string, number>
  rows: QueueRow[]
}

export default function QueueTelemetry() {
  const [data, setData] = useState<QueuePayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/queue')
        if (!mounted) return
        if (!res.ok) {
          const msg = await res.text()
          setError(`API error: ${res.status} ${msg}`)
          return
        }
        const json = await res.json()
        setData(json)
      } catch (err: any) {
        setError(err?.message ?? 'unknown error')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchData()
    const interval = window.setInterval(fetchData, 2000)
    return () => {
      mounted = false
      window.clearInterval(interval)
    }
  }, [])

  return (
    <div style={{ marginBottom: 24 }}>
      <h3>Queue Telemetry</h3>
      <div style={{ padding: 12, background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <p>Pending: {data?.counts.PENDING ?? 0}</p>
        <p>Processing: {data?.counts.PROCESSING ?? 0}</p>
        <p>Done: {data?.counts.DONE ?? 0}</p>
      </div>
      <div style={{ marginTop: 12 }}>
        <strong>Recent events</strong>
        {error ? (
          <p style={{ color: 'red' }}>{error}</p>
        ) : loading ? (
          <p>Loading queue...</p>
        ) : (
          <ul style={{ paddingLeft: 20 }}>
            {data?.rows.slice(0, 5).map((row) => (
              <li key={row.id}>
                {row.event_id} — {row.status} — {new Date(row.created_at).toLocaleTimeString()}
              </li>
            ))}
            {data?.rows?.length === 0 && <li>No events yet.</li>}
          </ul>
        )}
      </div>
    </div>
  )
}
