import { NextRequest, NextResponse } from 'next/server'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RECENT_SUBMISSIONS = new Map<string, number>()
const DUPLICATE_WINDOW_MS = 30_000

function isDuplicateSubmission(signature: string): boolean {
  const now = Date.now()
  for (const [key, timestamp] of RECENT_SUBMISSIONS.entries()) {
    if (now - timestamp > DUPLICATE_WINDOW_MS) {
      RECENT_SUBMISSIONS.delete(key)
    }
  }
  const previous = RECENT_SUBMISSIONS.get(signature)
  if (previous && now - previous < DUPLICATE_WINDOW_MS) {
    return true
  }
  RECENT_SUBMISSIONS.set(signature, now)
  return false
}

async function sendViaResend(payload: {
  name: string
  email: string
  subject: string
  message: string
}): Promise<{ ok: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY
  const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL
  if (!apiKey || !receiverEmail) {
    return { ok: false, reason: 'RESEND_API_KEY or CONTACT_RECEIVER_EMAIL not configured' }
  }

  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [receiverEmail],
      reply_to: payload.email,
      subject: `[Portfolio] ${payload.subject}`,
      text: `From: ${payload.name} (${payload.email})\nSubject: ${payload.subject}\n\n${payload.message}`,
    }),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText)
    return { ok: false, reason: `Email provider error (${res.status}): ${errText}` }
  }

  return { ok: true }
}

async function persistToFirebase(payload: {
  name: string
  email: string
  subject: string
  message: string
}): Promise<{ ok: boolean; reason?: string }> {
  const databaseUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL
  if (!databaseUrl) {
    return { ok: false, reason: 'NEXT_PUBLIC_FIREBASE_DATABASE_URL not configured' }
  }

  const base = databaseUrl.replace(/\/+$/, '')
  const secret = process.env.FIREBASE_DATABASE_SECRET
  const endpoint = secret
    ? `${base}/messages.json?auth=${encodeURIComponent(secret)}`
    : `${base}/messages.json`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      createdAt: new Date().toISOString(),
      status: 'unread',
    }),
  })

  if (!res.ok) {
    return { ok: false, reason: `Firebase RTDB rejected write (${res.status})` }
  }

  return { ok: true }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const name = typeof body.name === 'string' ? body.name.replace(/[\r\n]+/g, ' ').trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const subject = typeof body.subject === 'string' ? body.subject.replace(/[\r\n]+/g, ' ').trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields (name, email, subject, message) are required.' },
        { status: 400 }
      )
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      )
    }

    if (name.length > 120 || subject.length > 200 || message.length > 5000) {
      return NextResponse.json(
        { error: 'One or more fields exceed the allowed character limit.' },
        { status: 400 }
      )
    }

    const signature = `${email.toLowerCase()}::${subject}::${message}`
    if (isDuplicateSubmission(signature)) {
      return NextResponse.json(
        { error: 'Duplicate submission detected. Please wait a moment before sending again.' },
        { status: 429 }
      )
    }

    const payload = { name, email, subject, message }

    const [emailResult, dbResult] = await Promise.all([
      sendViaResend(payload).catch((err) => ({ ok: false, reason: String(err) })),
      persistToFirebase(payload).catch((err) => ({ ok: false, reason: String(err) })),
    ])

    if (!emailResult.ok && !dbResult.ok) {
      console.error('[Contact API] Delivery unavailable:', {
        email: emailResult.reason,
        firebase: dbResult.reason,
      })
      return NextResponse.json(
        {
          error:
            'Contact delivery is not configured on the server. Set RESEND_API_KEY and CONTACT_RECEIVER_EMAIL, or configure Firebase write permissions for /messages.',
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: emailResult.ok
          ? 'Message sent successfully.'
          : 'Message saved successfully.',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[Contact API] Unexpected error:', error)
    return NextResponse.json(
      { error: 'Failed to process contact request.' },
      { status: 500 }
    )
  }
}
