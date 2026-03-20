# ZeroOrigine Product Template

AI-native SaaS starter for the ZeroOrigine ecosystem.

## Stack
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Backend**: Supabase (Postgres + Auth + Storage)
- **Payments**: Stripe (Checkout + Webhooks)
- **Hosting**: Netlify
- **Analytics**: Plausible + PostHog
- **Support**: Crisp live chat
- **Error Tracking**: Sentry

## Setup
1. Clone from template: `gh repo create zeroorigine/{project_id} --template zeroorigine/zo-template`
2. Copy `.env.example` to `.env.local` and fill in project-specific values
3. Run `npm install && npm run dev`

## Structure
```
src/
  components/    # Reusable UI components
  lib/           # Supabase, Stripe, analytics clients
  pages/         # Next.js pages + API routes
  styles/        # Global CSS + Tailwind
public/          # Static assets
supabase/        # Migration files
scripts/         # Build & deploy helpers
```

## Isolation
Each product runs in its own Supabase schema. The `NEXT_PUBLIC_PROJECT_ID` env var ensures all data, payments, and analytics are scoped to this product only.
