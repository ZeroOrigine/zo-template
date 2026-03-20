import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})

// Helper: create checkout session with project_id metadata
export async function createCheckoutSession({
  priceId,
  customerEmail,
  successUrl,
  cancelUrl,
}: {
  priceId: string
  customerEmail?: string
  successUrl: string
  cancelUrl: string
}) {
  const projectId = process.env.NEXT_PUBLIC_PROJECT_ID!

  return stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: customerEmail,
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      project_id: projectId,
    },
    subscription_data: {
      metadata: {
        project_id: projectId,
      },
    },
  })
}
