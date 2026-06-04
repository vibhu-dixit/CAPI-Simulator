export type IngestInput = {
  eventId: string
  email?: string
  phone?: string
  text?: string
  metadata?: Record<string, unknown>
}

export function validateIngest(body: any): { success: boolean; data?: IngestInput; error?: string } {
  if (!body || typeof body !== 'object') return { success: false, error: 'invalid_json' }
  const { eventId, email, phone, text, metadata } = body
  if (!eventId || typeof eventId !== 'string' || eventId.trim() === '') return { success: false, error: 'missing_eventId' }
  if (email && typeof email === 'string' && !email.includes('@')) return { success: false, error: 'invalid_email' }
  if (phone && typeof phone !== 'string') return { success: false, error: 'invalid_phone' }
  if (text && typeof text !== 'string') return { success: false, error: 'invalid_text' }
  if (metadata && typeof metadata !== 'object') return { success: false, error: 'invalid_metadata' }
  return { success: true, data: { eventId, email, phone, text, metadata } }
}
