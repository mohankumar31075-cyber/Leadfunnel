-- ============================================================
-- LeadFunnel — Apollo-style CRM Database Schema (Supabase / Postgres)
-- Run this in Supabase SQL Editor: Dashboard → SQL Editor → New query
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. PROFILES (app users)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text,
  avatar_url text,
  role text default 'member', -- member | admin
  credits int default 100,
  credits_used int default 0,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- 2. COMPANIES (organizations)
-- ------------------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  apollo_id text unique,               -- Apollo organization id (if synced)
  name text not null,
  domain text unique,
  website text,
  industry text,
  sub_industry text,
  size text,                           -- e.g. '51-200'
  employee_count int,
  location text,
  city text,
  state text,
  country text,
  linkedin_url text,
  logo_url text,
  description text,
  founded_year int,
  funding_round text,
  total_funding text,
  tech_stack text[] default '{}',
  keywords text[] default '{}',
  -- enrichment payload from Apollo /api/v1/organizations/enrich
  raw jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ------------------------------------------------------------
-- 3. CONTACTS (people / leads) — the core "customer details"
-- ------------------------------------------------------------
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  apollo_id text unique,               -- Apollo person id
  first_name text,
  last_name text,
  full_name text generated always as (
    trim(coalesce(first_name,'') || ' ' || coalesce(last_name,''))
  ) stored,
  title text,                          -- job title
  seniority text,                      -- junior | senior | manager | director | vp | c_suite
  department text,
  employment_history jsonb default '[]'::jsonb,
  email text,
  email_status text,                   -- verified | guessed | unavailable
  phone text,
  mobile_phone text,
  linkedin_url text,
  photo_url text,
  location text,
  city text,
  state text,
  country text,
  company_id uuid references public.companies(id) on delete set null,
  company_name text,                   -- denormalized for fast search
  company_domain text,
  industry text,
  -- CRM fields
  status text default 'new',           -- new | saved | contacted | replied | converted | archived
  source text default 'apollo_search', -- apollo_search | manual | enrichment | import
  tags text[] default '{}',
  notes text,
  -- enrichment payload
  raw jsonb default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_contacts_email on public.contacts(email);
create index if not exists idx_contacts_company on public.contacts(company_id);
create index if not exists idx_contacts_title on public.contacts(title);
create index if not exists idx_contacts_status on public.contacts(status);
create index if not exists idx_contacts_search on public.contacts
  using gin (to_tsvector('english', coalesce(full_name,'') || ' ' || coalesce(title,'') || ' ' || coalesce(company_name,'')));

-- ------------------------------------------------------------
-- 4. SEQUENCES (outreach campaigns)
-- ------------------------------------------------------------
create table if not exists public.sequences (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text default 'draft',         -- draft | active | paused
  steps jsonb default '[]'::jsonb,     -- [{type:'email', subject, body, delay_days}]
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.sequence_enrollments (
  id uuid primary key default gen_random_uuid(),
  sequence_id uuid references public.sequences(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  step int default 0,
  status text default 'active',        -- active | paused | completed | bounced | replied
  enrolled_at timestamptz default now(),
  last_contacted_at timestamptz,
  unique(sequence_id, contact_id)
);

-- ------------------------------------------------------------
-- 5. CREDIT LEDGER (Apollo-style credit usage)
-- ------------------------------------------------------------
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  action text not null,                -- reveal_email | reveal_phone | enrichment | export
  amount int default 1,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- 6. API KEYS (for Apollo + custom integrations)
-- ------------------------------------------------------------
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  provider text not null,              -- apollo | leadfunnel
  key_encrypted text not null,         -- store encrypted in prod (Vault / KMS)
  last_used_at timestamptz,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- 7. ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.contacts enable row level security;
alter table public.sequences enable row level security;
alter table public.sequence_enrollments enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.api_keys enable row level security;

-- Permissive policies for MVP (tighten before production with auth.uid() checks)
create policy "allow all for anon" on public.profiles for all using (true) with check (true);
create policy "allow all for anon" on public.companies for all using (true) with check (true);
create policy "allow all for anon" on public.contacts for all using (true) with check (true);
create policy "allow all for anon" on public.sequences for all using (true) with check (true);
create policy "allow all for anon" on public.sequence_enrollments for all using (true) with check (true);
create policy "allow all for anon" on public.credit_transactions for all using (true) with check (true);
create policy "allow all for anon" on public.api_keys for all using (true) with check (true);

-- ------------------------------------------------------------
-- 8. SEED DATA (demo — delete in production)
-- ------------------------------------------------------------
insert into public.companies (name, domain, website, industry, size, employee_count, location, city, country, description, tech_stack)
values
  ('Razorpay', 'razorpay.com', 'https://razorpay.com', 'Financial Services', '51-200', 180, 'Bengaluru, Karnataka, India', 'Bengaluru', 'India', 'Payment gateway for businesses', array['React','Node.js','Postgres']),
  ('Freshworks', 'freshworks.com', 'https://freshworks.com', 'Software', '1001-5000', 4200, 'Chennai, Tamil Nadu, India', 'Chennai', 'India', 'SaaS customer engagement suite', array['React','Python','AWS']),
  ('Zerodha', 'zerodha.com', 'https://zerodha.com', 'Financial Services', '501-1000', 850, 'Bengaluru, Karnataka, India', 'Bengaluru', 'India', 'Discount stock broking platform', array['Go','React','Postgres']),
  ('Flipkart', 'flipkart.com', 'https://flipkart.com', 'Retail', '10001+', 32000, 'Bengaluru, Karnataka, India', 'Bengaluru', 'India', 'E-commerce marketplace', array['Java','React','Kafka']),
  ('Stripe', 'stripe.com', 'https://stripe.com', 'Financial Services', '5001-10000', 7000, 'San Francisco, California, United States', 'San Francisco', 'United States', 'Payments infrastructure', array['Ruby','React','Go'])
on conflict (domain) do nothing;

insert into public.contacts (first_name, last_name, title, seniority, department, email, email_status, phone, linkedin_url, location, city, country, company_name, company_domain, industry, status, source)
values
  ('Ananya', 'Sharma', 'Head of Growth', 'director', 'Marketing', 'ananya.sharma@razorpay.com', 'verified', '+91 98765 43210', 'https://linkedin.com/in/ananyasharma', 'Bengaluru, Karnataka, India', 'Bengaluru', 'India', 'Razorpay', 'razorpay.com', 'Financial Services', 'saved', 'apollo_search'),
  ('Rohan', 'Mehta', 'VP Sales', 'vp', 'Sales', 'rohan.mehta@freshworks.com', 'verified', '+91 98120 34567', 'https://linkedin.com/in/rohanmehta', 'Chennai, Tamil Nadu, India', 'Chennai', 'India', 'Freshworks', 'freshworks.com', 'Software', 'new', 'apollo_search'),
  ('Priya', 'Nair', 'Founder & CEO', 'c_suite', 'Executive', 'priya.nair@zerodha.com', 'verified', '+91 98450 12345', 'https://linkedin.com/in/priyanair', 'Bengaluru, Karnataka, India', 'Bengaluru', 'India', 'Zerodha', 'zerodha.com', 'Financial Services', 'contacted', 'apollo_search'),
  ('Arjun', 'Reddy', 'Senior Product Manager', 'senior', 'Product', 'arjun.reddy@flipkart.com', 'guessed', '+91 90080 11223', 'https://linkedin.com/in/arjunreddy', 'Bengaluru, Karnataka, India', 'Bengaluru', 'India', 'Flipkart', 'flipkart.com', 'Retail', 'new', 'apollo_search'),
  ('Sarah', 'Chen', 'VP Engineering', 'vp', 'Engineering', 'sarah.chen@stripe.com', 'verified', '+1 415 555 0132', 'https://linkedin.com/in/sarahchen', 'San Francisco, California, United States', 'San Francisco', 'United States', 'Stripe', 'stripe.com', 'Financial Services', 'saved', 'apollo_search')
on conflict do nothing;

-- ============================================================
-- 9. EMAIL LOGS (sequence sends) — added for sequence sending
-- ============================================================
create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid references public.sequence_enrollments(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  sequence_id uuid references public.sequences(id) on delete set null,
  step int default 0,
  subject text,
  body text,
  status text default 'sent',  -- sent | failed | bounced
  provider_message_id text,
  created_at timestamptz default now()
);
alter table public.email_logs enable row level security;
create policy "allow all for anon" on public.email_logs for all using (true) with check (true);

-- Auto-create profile on signup (Supabase Auth)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, credits)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), 100)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
