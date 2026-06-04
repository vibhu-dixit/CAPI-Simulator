import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'

export async function GET() {
  const rows = await prisma.eventQueue.findMany({
    orderBy: { created_at: 'desc' },
    take: 20,
    select: {
      id: true,
      event_id: true,
      status: true,
      payload: true,
      output: true,
      created_at: true,
      updated_at: true,
    },
  })

  const counts = rows.reduce(
    (acc, row) => {
      acc[row.status] = (acc[row.status] ?? 0) + 1
      return acc
    },
    { PENDING: 0, PROCESSING: 0, DONE: 0 } as Record<string, number>
  )

  return NextResponse.json({ counts, rows })
}
