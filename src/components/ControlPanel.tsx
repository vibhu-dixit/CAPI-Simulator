"use client"

import React, { useState } from 'react'

export default function ControlPanel() {
  const [text, setText] = useState('Interested in pricing and demo for enterprise seats')
  const [email, setEmail] = useState('alice@example.com')
  const [phone, setPhone] = useState('+15555551234')
  const [statusMessage, setStatusMessage] = useState<string>('Ready to send event.')

  async function send() {
    const eventId = `evt-${Date.now()}`
    setStatusMessage('Sending event...')
    try {
      const response = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, text, email, phone }),
      })
      const json = await response.json()
      if (!response.ok) {
        setStatusMessage(`Failed: ${json.error ?? response.statusText}`)
      } else {
        setStatusMessage(`Accepted event ${eventId}`)
      }
    } catch (err: any) {
      setStatusMessage(`Send error: ${err.message}`)
    }
  }

  return (
    <div>
      <h2>Control Panel</h2>
      <div>
        <label>Text</label>
        <textarea style={{ width: '100%' }} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label>Phone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <button onClick={send}>Send Mock Event</button>
      <div style={{ marginTop: 12, color: '#374151' }}>{statusMessage}</div>
    </div>
  )
}
