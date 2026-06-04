import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'
import { validateIngest } from '../../../lib/schemas'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = validateIngest(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error ?? 'invalid_request' }, { status: 400 })

  const { eventId, email, phone, text, metadata } = parsed.data as any

  try {
    // Attempt to create processed marker; unique constraint enforces idempotency
    await prisma.processedEvent.create({ data: { event_id: eventId } })
  } catch (err: any) {
    // Prisma unique violation code P2002
    if (err?.code === 'P2002') return NextResponse.json({ error: 'duplicate_event' }, { status: 409 })
    console.error('processedEvent create error', err)
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }

  try {
    await prisma.eventQueue.create({ data: { event_id: eventId, payload: { email, phone, text, metadata } } })
  } catch (err) {
    console.error('eventQueue insert error', err)
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }

  return NextResponse.json({ status: 'accepted' }, { status: 202 })
}
