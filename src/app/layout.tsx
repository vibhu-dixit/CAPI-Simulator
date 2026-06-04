import './globals.css'
import React from 'react'

export const metadata = {
  title: 'Predictive CAPI Queue Pipeline',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main style={{ padding: 20 }}>{children}</main>
      </body>
    </html>
  )
}
