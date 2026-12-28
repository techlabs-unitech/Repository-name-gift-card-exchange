import crypto from 'node:crypto'

export const config = {
  api: {
    bodyParser: false,
  },
}

async function readRawBody(req) {
  const chunks = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed. Use POST.' })
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!webhookSecret) {
    return res.status(503).json({
      error: 'Razorpay webhook is not configured yet. Set RAZORPAY_WEBHOOK_SECRET in Vercel environment variables.',
    })
  }

  const signature = req.headers['x-razorpay-signature']
  if (!signature) {
    return res.status(400).json({ error: 'Missing x-razorpay-signature header.' })
  }

  let rawBody
  try {
    rawBody = await readRawBody(req)
  } catch {
    return res.status(400).json({ error: 'Could not read webhook body.' })
  }

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex')

  const expectedBuffer = Buffer.from(expected, 'utf8')
  const signatureBuffer = Buffer.from(String(signature), 'utf8')
  const verified =
    expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer)

  if (!verified) {
    return res.status(400).json({ error: 'Webhook signature verification failed.' })
  }

  // Signature is valid. Parse for logging/future fulfilment hooks, but always
  // acknowledge quickly so Razorpay does not retry. Persist the event and
  // update the order in Supabase here before taking real money.
  let event
  try {
    event = JSON.parse(rawBody.toString('utf8'))?.event || null
  } catch {
    event = null
  }

  return res.status(200).json({ received: true, event })
}
