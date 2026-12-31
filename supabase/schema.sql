-- =====================================================================
--  BWF website ka database
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run" dabayein. Bas ek dafa chalani hai.
--  (Database pehle se bana hua hai to ye nahi, "admission-update.sql" chalayein.)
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
  status           text not null default 'Pending',  -- Pending / Approved / Rejected / Waiting

  -- Naya form (5th / 6th). Sab khali ho sakte hain: purani darkhwaston mein ye nahi hain.
  -- current_class, previous_school, guardian_cnic, notes ab sirf purani darkhwaston ke liye hain.
  applying_class         text check (applying_class in ('5th', '6th')),
  test_centre            text check (test_centre in ('Skardu', 'Gilgit', 'Parachinar', 'Kohat', 'BWF Islamabad')),
  nationality            text check (length(nationality) <= 100),
  b_form_no              text check (length(b_form_no) <= 30),
  whatsapp_no            text check (length(whatsapp_no) <= 30),
  transaction_id         text check (length(transaction_id) <= 100),
  declaration_accepted   boolean,
  submission_id          uuid unique,
  receipt_path           text check (receipt_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/receipt\.(jpg|png|pdf)$'),
  death_certificate_path text check (death_certificate_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/death-certificate\.(jpg|png|pdf)$'),
  photo_path             text check (photo_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/photo\.(jpg|png)$'),
  guardian_cnic_path     text check (guardian_cnic_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/guardian-cnic\.(jpg|png|pdf)$')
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
