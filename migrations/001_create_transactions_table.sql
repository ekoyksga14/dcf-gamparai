-- Migration: create transactions table
-- Run this in Supabase SQL editor or via psql

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  amount numeric not null check (amount > 0),
  note text,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security to prevent anonymous/unauthenticated access.
-- Policies below allow access only for authenticated users (role = 'authenticated').
-- Review and adjust policies when adding user scoping (e.g., user_id column).
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to SELECT
CREATE POLICY allow_authenticated_select ON transactions
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Allow authenticated users to INSERT
CREATE POLICY allow_authenticated_insert ON transactions
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to UPDATE
CREATE POLICY allow_authenticated_update ON transactions
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to DELETE
CREATE POLICY allow_authenticated_delete ON transactions
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Development-only policies
-- WARNING: The policies below allow access using the anon role. Do NOT enable
-- these in production. Remove or comment out before deploying.
-- These are intended to speed up local development when you don't use auth.
CREATE POLICY allow_anon_select_dev ON transactions
  FOR SELECT
  USING (auth.role() = 'anon');

CREATE POLICY allow_anon_insert_dev ON transactions
  FOR INSERT
  WITH CHECK (auth.role() = 'anon');

CREATE POLICY allow_anon_update_dev ON transactions
  FOR UPDATE
  USING (auth.role() = 'anon')
  WITH CHECK (auth.role() = 'anon');

CREATE POLICY allow_anon_delete_dev ON transactions
  FOR DELETE
  USING (auth.role() = 'anon');

-- Optional: add example categories table or indexes if needed
-- create index on transactions (date desc);
