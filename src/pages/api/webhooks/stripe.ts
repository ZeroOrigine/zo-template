import type { NextApiRequest, NextApiResponse } from 'next'
import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase-server'
import Stripe from 'stripe'

// Disable body parsing — Stripe needs raw body for signature verification
export const config = { api: { bodyParser: false } }

async function buffer(readable: NextApiRequest): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const buf = await buffer(req)
  const sig = req.headers['stripe-signature'] as string
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(buf, sig, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return res.status(400).send('Webhook Error')
  }

  const supabase = createAdminClient()
  const projectId = process.env.NEXT_PUBLIC_PROJECT_ID!

  // Verify this event belongs to our project
  const eventMetadata = (event.data.object as any)?.metadata
  if (eventMetadata?.project_id && eventMetadata.project_id !== projectId) {
    console.warn(`Event project_id mismatch: ${eventMetadata.project_id} vs ${projectId}`)
    return res.status(200).json({ received: true, skipped: true })
  }

  // Log revenue event
  await supabase.from('zo_revenue_events').insert({
    project_id: projectId,
    stripe_event_id: event.id,
    event_type: event.type,
    amount_cents: (event.data.object as any)?.amount_total || (event.data.object as any)?.amount || 0,
    currency: (event.data.object as any)?.currency || 'usd',
    customer_email: (event.data.object as any)?.customer_email || null,
    stripe_customer_id: (event.data.object as any)?.customer || null,
    stripe_subscription_id: (event.data.object as any)?.subscription || null,
    metadata: eventMetadata || {},
  })

  // Handle specific events
  switch (event.type) {
    case 'checkout.session.completed':
      // Activate subscription in product's schema
      break
    case 'customer.subscription.deleted':
      // Deactivate subscription
      break
    case 'invoice.payment_failed':
      // Flag past_due
      break
  }

  res.status(200).json({ received: true })
}
