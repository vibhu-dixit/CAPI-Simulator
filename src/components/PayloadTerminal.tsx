"use client"

import { useEffect, useState } from 'react'

type QueueRow = {
  id: number
  event_id: string
  status: string
  output: unknown
}

type QueuePayload = {
  counts: Record<string, number>
  rows: QueueRow[]
}

export default function PayloadTerminal() {
  const [payload, setPayload] = useState<string>('Final hashed payload will show here after processing.')
  const [status, setStatus] = useState<string>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function fetchPayload() {
      setStatus('loading')
      setError(null)
      try {
        const res = await fetch('/api/queue')
        if (!mounted) return
        if (!res.ok) {
          const msg = await res.text()
          setError(`API error: ${res.status} ${msg}`)
          setStatus('error')
          return
        }
        const data: QueuePayload = await res.json()
        const doneRow = data.rows.find((row) => row.status === 'DONE')
        if (doneRow?.output) {
          setPayload(JSON.stringify(doneRow.output, null, 2))
          setStatus('done')
        } else {
          setStatus('waiting')
          setPayload('Waiting for processed payload...')
        }
      } catch (err: any) {
        setError(err?.message ?? 'unknown error')
        setStatus('error')
      }
    }

    fetchPayload()
    const interval = window.setInterval(fetchPayload, 2000)
    return () => {
      mounted = false
      window.clearInterval(interval)
    }
  }, [])

  return (
    <div>
      <h3>Payload Terminal</h3>
      <div style={{ marginBottom: 8, color: error ? 'red' : '#374151' }}>
        {error ? `Error: ${error}` : status === 'loading' ? 'Loading payload...' : status === 'waiting' ? 'Waiting for processed payload...' : 'Processed payload:'}
      </div>
      <pre style={{ background: '#f3f3f3', padding: 10, minHeight: 180, overflowX: 'auto' }}>{payload}</pre>
    </div>
  )
}
