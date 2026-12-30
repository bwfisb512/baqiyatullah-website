-- =====================================================================
--  BWF website ka database
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run" dabayein. Bas ek dafa chalani hai.
-- =====================================================================

-- 1) Online dakhla (admission) ki darkhwastein
create table if not exists public.admissions (
  id               bigint generated always as identity primary key,
  created_at       timestamptz not null default now(),
  tracking_no      text not null unique,
  student_name     text not null,
  father_name      text not null,
  date_of_birth    date,
  current_class    text,
  previous_school  text,
  father_status    text,          -- shaheed / wafat / hayat
  guardian_name    text not null,
  guardian_relation text,
  guardian_phone   text not null,
  guardian_cnic    text,
  address          text,
  notes            text,
  status           text not null default 'Pending'  -- Pending / Approved / Rejected / Waiting
);

-- 2) Atiyat (donations) aur kafalat ki ittelaat
create table if not exists public.donations (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  donor_name    text not null,
  phone         text not null,
  email         text,
  city          text,
  donation_type text not null,   -- Zakat, Khums, Kafalat waghera
  amount        numeric,
  method        text,            -- Bank / Easypaisa / JazzCash
  reference     text,            -- transaction id
  message       text,
  verified      boolean not null default false
);

-- 3) Rabta (contact), shikayat aur tajaweez
create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null,
  phone       text,
  email       text,
  kind        text not null default 'سوال',  -- sawal / shikayat / tajweez
  message     text not null
);

-- Hifazat (Row Level Security): website se log sirf NAYA data bhej sakte hain,
-- kisi ka data parh ya mita nahi sakte. Aap data Supabase dashboard ke
-- "Table Editor" mein dekh sakte hain.
alter table public.admissions enable row level security;
alter table public.donations  enable row level security;
alter table public.messages   enable row level security;

drop policy if exists "website can insert" on public.admissions;
drop policy if exists "website can insert" on public.donations;
drop policy if exists "website can insert" on public.messages;

create policy "website can insert" on public.admissions for insert to anon with check (status = 'Pending');
create policy "website can insert" on public.donations  for insert to anon with check (verified = false);
create policy "website can insert" on public.messages   for insert to anon with check (true);

-- Ijazat (grant): naye Supabase projects website (anon) ko khud se tables ki
-- ijazat nahi dete. Is ke baghair forms "permission denied" dete hain.
-- Sirf INSERT (naya data bhejna) ki ijazat: parhna / badalna / mitana ab bhi band hai.
grant usage on schema public to anon;
grant insert on public.admissions, public.donations, public.messages to anon;
