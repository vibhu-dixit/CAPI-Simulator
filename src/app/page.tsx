import React from 'react'
import ControlPanel from '../components/ControlPanel'
import QueueTelemetry from '../components/QueueTelemetry'
import PayloadTerminal from '../components/PayloadTerminal'

export default function Page() {
  return (
    <div style={{ display: 'flex', gap: 20 }}>
      <div style={{ flex: 1 }}>
        <ControlPanel />
      </div>
      <div style={{ flex: 1 }}>
        <QueueTelemetry />
        <PayloadTerminal />
      </div>
    </div>
  )
}
