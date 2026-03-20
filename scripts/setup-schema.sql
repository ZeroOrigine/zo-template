-- ============================================
-- Per-Product Schema Setup
-- Run this ONCE when creating a new product
-- Replace {PROJECT_SCHEMA} with the project's schema name
-- ============================================

-- Create isolated schema
CREATE SCHEMA IF NOT EXISTS {PROJECT_SCHEMA};

-- Users table (links to auth.users)
CREATE TABLE IF NOT EXISTS {PROJECT_SCHEMA}.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  stripe_customer_id TEXT,
  subscription_status TEXT DEFAULT 'free' CHECK (subscription_status IN ('free', 'active', 'canceled', 'past_due')),
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'starter', 'pro')),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE {PROJECT_SCHEMA}.users ENABLE ROW LEVEL SECURITY;

-- Users can only read/update their own row
CREATE POLICY "Users read own" ON {PROJECT_SCHEMA}.users
  FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users update own" ON {PROJECT_SCHEMA}.users
  FOR UPDATE USING (id = auth.uid());

-- Service role full access
CREATE POLICY "Service role full" ON {PROJECT_SCHEMA}.users
  FOR ALL USING (auth.role() = 'service_role');
