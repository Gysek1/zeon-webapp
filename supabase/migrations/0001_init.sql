-- ZEON web app — initial schema.
-- Every table has Row Level Security ON and no policies: the public (anon/authenticated) keys
-- cannot read or write any table. The Next.js server reads and writes with the service-role key
-- after checking who the user is (see src/lib/auth.ts).

create extension if not exists pgcrypto;

-- ---------- people ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'staff')),
  org_name text,
  org_email text,
  org_type text,
  details jsonb not null default '{}'::jsonb,       -- gender, dob, cadre, career stage, conhess, salary band, department…
  sizes jsonb not null default '{}'::jsonb,         -- saved size profile for reorders
  points integer not null default 0,
  referral_code text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- orders ----------
-- kind: team  = admin team order (one invoice, 70% deposit / 30% balance)
--       group = individualised team order run by a representative (each member pays 100%)
--       solo  = one person ordering for themselves (pays 100%)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,                       -- e.g. ZN-MEM-2611-083 (also the invite code)
  pid text unique,                                 -- product ID issued on payment, e.g. PID-MEM-2611-0412
  kind text not null check (kind in ('team', 'group', 'solo')),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,                             -- selection / team name
  institution_name text,
  institution_type text,
  institution_logo text,
  address text,
  headcount integer not null default 1,
  org_email text,
  deadline date,
  status text not null default 'draft' check (status in ('draft', 'collecting', 'review', 'awaiting_payment', 'in_production', 'dispatched', 'delivered', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'deposit_paid', 'paid')),
  pay_plan text not null default 'deposit' check (pay_plan in ('deposit', 'full')),
  design jsonb not null default '{}'::jsonb,
  customisation jsonb not null default '{}'::jsonb,
  accessories jsonb not null default '{}'::jsonb,
  boq jsonb not null default '{}'::jsonb,           -- {requested_at, path, name, uploaded_at, approved_at, total, lines:[…]}
  stage integer not null default 0,                -- index into STAGES
  eta date,
  rep_pct numeric,                                 -- representative remuneration suggested by the rep
  rep_status text not null default 'none' check (rep_status in ('none', 'proposed', 'approved', 'declined')),
  extras jsonb not null default '{}'::jsonb,        -- partnership doc, documentary request, reminders setting…
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_owner_idx on public.orders(owner_id);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  line text not null default 'main' check (line in ('main', 'ankara')),
  name text not null,
  uniform_type text not null default 'Scrubs',
  colour text not null default 'Navy Blue',
  users integer not null default 1,
  units integer not null default 1,
  sort integer not null default 0
);
create index departments_order_idx on public.departments(order_id);

-- one row per wearer (team member, group member, or the solo buyer)
create table public.members (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  sub_id text,                                      -- e.g. ZN-MEM-2611-083-N07
  full_name text,
  email text,
  phone text,
  department_name text,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'profile' check (status in ('profile', 'designing', 'sized', 'submitted')),
  sizes jsonb not null default '{}'::jsonb,         -- {sex, size, fit, method, measurements:{…}, session:{…}}
  design jsonb not null default '{}'::jsonb,
  customisation jsonb not null default '{}'::jsonb,
  accessories jsonb not null default '{}'::jsonb,
  amount numeric not null default 0,
  paid boolean not null default false,
  sent_to_rep_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, user_id)
);
create index members_order_idx on public.members(order_id);
create index members_user_idx on public.members(user_id);

-- ---------- files ----------
create table public.uploads (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  member_id uuid references public.members(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('design', 'pinterest', 'logo', 'boq', 'payment_proof', 'partnership', 'staff_list', 'invoice', 'other')),
  path text not null,
  name text not null,
  size bigint,
  mime text,
  created_at timestamptz not null default now()
);
create index uploads_order_idx on public.uploads(order_id);

-- ---------- design help ----------
create table public.designer_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  member_id uuid references public.members(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  brief text not null,
  best_time text,
  status text not null default 'new' check (status in ('new', 'contacted', 'proof_sent', 'done')),
  created_at timestamptz not null default now()
);

-- ---------- payments (bank transfer + proof) ----------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  member_id uuid references public.members(id) on delete cascade,
  payer_id uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('deposit', 'balance', 'full')),
  amount numeric not null,
  reference text,
  proof_upload_id uuid references public.uploads(id) on delete set null,
  status text not null default 'submitted' check (status in ('submitted', 'confirmed', 'rejected')),
  note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index payments_order_idx on public.payments(order_id);

-- ---------- production tracker ----------
create table public.production_updates (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  stage integer not null,
  note text,
  delayed boolean not null default false,
  eta date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index production_updates_order_idx on public.production_updates(order_id);

-- ---------- reviews & points ----------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'review' check (kind in ('review', 'feedback')),
  rating integer,
  body text,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);
create index points_ledger_user_idx on public.points_ledger(user_id);

-- ---------- Voice of Healthcare (customer discovery) ----------
create table public.voh_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null,                         -- sha256 of the participant's secret token
  user_id uuid references public.profiles(id) on delete set null,
  mode text not null default 'ai' check (mode in ('ai', 'agent', 'questionnaire')),
  participant jsonb not null default '{}'::jsonb,
  consent jsonb not null default '{}'::jsonb,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  summary text,
  insights jsonb not null default '{}'::jsonb,
  duration_sec integer,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.voh_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.voh_sessions(id) on delete cascade,
  role text not null check (role in ('assistant', 'user')),
  content text not null,
  created_at timestamptz not null default now()
);
create index voh_messages_session_idx on public.voh_messages(session_id, created_at);

create table public.research_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  question text not null,
  answer text not null,
  context text,
  created_at timestamptz not null default now()
);

-- Kemi hand-offs, documentary requests, measurement-session bookings, field-agent bookings…
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('human_chat', 'documentary', 'measurement_session', 'field_agent', 'contact', 'staff_list', 'volunteer', 'questionnaire', 'interviewer_kit', 'invite_colleague', 'designer_brief')),
  user_id uuid references public.profiles(id) on delete set null,
  order_id uuid references public.orders(id) on delete cascade,
  name text,
  contact text,
  message text,
  data jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security: on, with no policies (server-only access) ----------
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.departments enable row level security;
alter table public.members enable row level security;
alter table public.uploads enable row level security;
alter table public.designer_requests enable row level security;
alter table public.payments enable row level security;
alter table public.production_updates enable row level security;
alter table public.reviews enable row level security;
alter table public.points_ledger enable row level security;
alter table public.voh_sessions enable row level security;
alter table public.voh_messages enable row level security;
alter table public.research_answers enable row level security;
alter table public.requests enable row level security;

-- ---------- helpers ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
create trigger members_touch before update on public.members for each row execute function public.touch_updated_at();

-- create a profile row for every new auth user
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- keep profiles.points equal to the ledger total
create or replace function public.apply_points() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set points = coalesce(points, 0) + new.delta where id = new.user_id;
  return new;
end $$;
create trigger points_apply after insert on public.points_ledger for each row execute function public.apply_points();

-- these are trigger-only: nobody calls them directly through the API
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.apply_points() from public, anon, authenticated;

-- private storage bucket for design files, payment proofs, BOQs and documents
insert into storage.buckets (id, name, public, file_size_limit)
values ('uploads', 'uploads', false, 26214400)
on conflict (id) do nothing;
