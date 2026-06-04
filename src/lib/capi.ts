import crypto from 'crypto'

export function sha256Hex(input: string) {
  return crypto.createHash('sha256').update(input).digest('hex')
}

export function buildCapiPayload(opts: { eventId: string; email?: string; phone?: string; text?: string; predictedLTV?: number }) {
  const hashedEmail = opts.email ? sha256Hex(opts.email.trim().toLowerCase()) : undefined
  const hashedPhone = opts.phone ? sha256Hex(opts.phone.replace(/[^0-9]/g, '')) : undefined

  return {
    event_name: 'CustomPredictiveLead',
    event_time: new Date().toISOString(),
    external_id: opts.eventId,
    user_data: {
      em: hashedEmail,
      ph: hashedPhone,
    },
    custom_data: {
      predicted_ltv: opts.predictedLTV ?? null,
      text: opts.text ?? null,
    },
  }
}
