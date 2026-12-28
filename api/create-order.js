const MAX_AMOUNT_INR = 1000000

function sendJson(res, status, body) {
  res.status(status).json(body)
}

function parseBody(req) {
  if (!req.body) return {}
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body) } catch { return null }
  }
  return req.body
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.' })
  }

  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) {
    return sendJson(res, 503, {
      error: 'Razorpay is not configured yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel environment variables.',
    })
  }

  const body = parseBody(req)
  if (!body || typeof body !== 'object') {
    return sendJson(res, 400, { error: 'Invalid JSON body.' })
  }

  const { amount, items, customer } = body
  const amountInr = Number(amount)

  if (!Number.isFinite(amountInr) || amountInr <= 0 || amountInr > MAX_AMOUNT_INR) {
    return sendJson(res, 400, { error: 'A valid amount in INR is required.' })
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return sendJson(res, 400, { error: 'At least one item is required.' })
  }
  for (const item of items) {
    const price = Number(item?.price)
    const quantity = Number(item?.quantity)
    if (!item?.id || !item?.name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return sendJson(res, 400, { error: 'Each item must have an id, name, valid price and quantity.' })
    }
  }
  if (!customer?.name?.trim() || !isValidEmail(customer?.email)) {
    return sendJson(res, 400, { error: 'Customer name and a valid email are required.' })
  }

  // The storefront total is item subtotal + 2% service fee. Reject mismatches
  // so a tampered browser amount cannot silently change the payable total.
  // NOTE: item prices still come from the browser catalog; before taking real
  // money, re-price items server-side from Supabase inventory.
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0)
  const expectedTotal = subtotal + Math.round(subtotal * 0.02)
  if (Math.abs(expectedTotal - amountInr) > 1) {
    return sendJson(res, 400, { error: 'Amount does not match the items total. Please refresh your bag and try again.' })
  }

  const receipt = `giftly_${Date.now()}`.slice(0, 40)
  const notes = {
    customer_name: String(customer.name).trim().slice(0, 100),
    customer_email: String(customer.email).trim().slice(0, 100),
    item_count: String(items.reduce((sum, item) => sum + Number(item.quantity), 0)),
    items: items.map((item) => `${item.name} x${item.quantity}`).join(', ').slice(0, 250),
  }

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100), // paise
        currency: 'INR',
        receipt,
        notes,
      }),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.id) {
      return sendJson(res, 502, {
        error: data?.error?.description || 'Razorpay could not create the order. Please try again.',
      })
    }

    return sendJson(res, 200, {
      orderId: data.id,
      amount: data.amount,
      currency: data.currency || 'INR',
      keyId,
      receipt: data.receipt || receipt,
    })
  } catch {
    return sendJson(res, 502, { error: 'Could not reach Razorpay. Please try again.' })
  }
}
