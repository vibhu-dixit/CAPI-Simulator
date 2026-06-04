import { prisma } from './prisma'
import { computeConversionProbability, predictedLTV } from './evaluator'
import { buildCapiPayload } from './capi'

async function processOne() {
  // Use a raw query to select a pending row with FOR UPDATE SKIP LOCKED
  const rows: any[] = await prisma.$queryRaw`
    SELECT * FROM "EventQueue" WHERE status = 'PENDING' ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1
  `
  const row = rows && rows[0]
  if (!row) return false

  try {
    // mark processing
    await prisma.eventQueue.update({ where: { id: row.id }, data: { status: 'PROCESSING' } })

    const payload = row.payload as any
    const prob = computeConversionProbability(payload?.text)
    const ltv = predictedLTV(1000, payload?.text)
    const capi = buildCapiPayload({ eventId: row.event_id, email: payload?.email, phone: payload?.phone, text: payload?.text, predictedLTV: ltv })

    await prisma.eventQueue.update({ where: { id: row.id }, data: { output: capi, status: 'DONE' } })
    console.log('Processed event', row.event_id, 'prob', prob)
    return true
  } catch (err) {
    console.error('worker processing error', err)
    // reset to PENDING on error
    await prisma.eventQueue.update({ where: { id: row.id }, data: { status: 'PENDING' } })
    return false
  }
}

export async function runWorkerLoop(pollMs = 1000) {
  while (true) {
    try {
      const did = await processOne()
      if (!did) await new Promise((r) => setTimeout(r, pollMs))
    } catch (err) {
      console.error('worker loop error', err)
      await new Promise((r) => setTimeout(r, pollMs))
    }
  }
}

// When executed directly under node with the ts-node ESM loader,
// `require.main === module` is not available; use argv check instead.
const scriptArg = process.argv[1] || ''
if (scriptArg.endsWith('src/lib/worker.ts') || scriptArg.endsWith('worker.ts')) {
  runWorkerLoop().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
