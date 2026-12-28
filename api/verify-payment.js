import crypto from 'node:crypto'

function parseBody(req) {
  if (!req.body) return {}
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body) } catch { return null }
  }
  return req.body
}

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed. Use POST.' })
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keySecret) {
    return res.status(503).json({
      error: 'Razorpay is not configured yet. Set RAZORPAY_KEY_SECRET in Vercel environment variables.',
    })
  }

  const body = parseBody(req)
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid JSON body.' })
  }

  const orderId = body.razorpay_order_id || body.orderId
  const paymentId = body.razorpay_payment_id || body.paymentId
  const signature = body.razorpay_signature || body.signature

  if (!orderId || !paymentId || !signature) {
    return res.status(400).json({ error: 'razorpay_order_id, razorpay_payment_id and razorpay_signature are required.' })
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')

  const expectedBuffer = Buffer.from(expected, 'utf8')
  const signatureBuffer = Buffer.from(String(signature), 'utf8')
  const verified =
    expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer)

  if (!verified) {
    return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' })
  }

  return res.status(200).json({ verified: true, orderId, paymentId })
}
