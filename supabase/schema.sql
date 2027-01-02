-- =====================================================================
--  BWF website ka database
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run" dabayein. Bas ek dafa chalani hai.
--  (Database pehle se bana hua hai to ye nahi, "admission-update.sql", phir "admission-settings.sql", "highlights.sql" aur "admission-fields.sql" chalayein.)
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
  -- current_class aur notes ab sirf purani darkhwaston ke liye hain.
  applying_class         text check (length(applying_class) <= 50),  -- fehrist: admission_settings
  test_centre            text check (length(test_centre) <= 50),
  nationality            text check (length(nationality) <= 100),
  b_form_no              text check (length(b_form_no) <= 30),
  whatsapp_no            text check (length(whatsapp_no) <= 30),
  transaction_id         text check (length(transaction_id) <= 100),
  declaration_accepted   boolean,
  submission_id          uuid unique,
  receipt_path           text check (receipt_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/receipt\.(jpg|png|pdf)$'),
  death_certificate_path text check (death_certificate_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/death-certificate\.(jpg|png|pdf)$'),
  photo_path             text check (photo_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/photo\.(jpg|png)$'),
  guardian_cnic_path     text check (guardian_cnic_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/guardian-cnic\.(jpg|png|pdf)$'),

  -- "admission-fields.sql" wale khane
  gender                 text check (gender in ('Male', 'Female')),
  religion               text check (length(religion) <= 100),
  father_cnic            text check (length(father_cnic) <= 30),
  mother_status          text check (mother_status in ('Alive', 'Deceased')),
  father_death_date      date,
  mother_death_date      date,
  last_class             text check (length(last_class) <= 100)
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

-- =====================================================================
--  Dakhla kholna / band karna. Yehi hissa "admission-settings.sql" aur "admin.sql" mein bhi hai:
--  teeno ko ek jaisa rakhein. Save karna, audit log aur documents ka taala admin.sql mein hai.
-- =====================================================================

-- 1) Settings: hamesha sirf ek row. Seedha koi nahi parh / likh sakta, sirf neeche ke functions.
create table if not exists public.admission_settings (
  id                smallint primary key default 1 check (id = 1),
  is_open           boolean not null default true,
  opens_at          timestamptz,   -- band ho to is waqt khud khulta hai
  closes_at         timestamptz,   -- is waqt khud band hota hai
  notice_open_en    text not null default '' check (length(notice_open_en) <= 1000),
  notice_open_ur    text not null default '' check (length(notice_open_ur) <= 1000),
  notice_closed_en  text not null default '' check (length(notice_closed_en) <= 1000),
  notice_closed_ur  text not null default '' check (length(notice_closed_ur) <= 1000),
  test_date         date,
  fee               integer not null default 500 check (fee between 1 and 1000000),
  classes           jsonb not null check (jsonb_typeof(classes) = 'array'),
  centres           jsonb not null check (jsonb_typeof(centres) = 'array'),
  show_on_home      boolean not null default false,
  revision          integer not null default 1,
  updated_at        timestamptz not null default now(),
  updated_by        uuid
);
alter table public.admission_settings enable row level security;
revoke all on public.admission_settings from public, anon, authenticated;

-- Pehli dafa: dakhla KHULA, aur wahi classes / centres jo form mein pehle se hain
insert into public.admission_settings (id, classes, centres) values (1,
  '[{"value":"5th","en":"Class 5th","ur":"پنجم (5th)","on":true},
    {"value":"6th","en":"Class 6th","ur":"ششم (6th)","on":true}]',
  '[{"value":"Skardu","en":"Skardu","ur":"سکردو","on":true},
    {"value":"Gilgit","en":"Gilgit","ur":"گلگت","on":true},
    {"value":"Parachinar","en":"Parachinar","ur":"پاراچنار","on":true},
    {"value":"Kohat","en":"Kohat","ur":"کوہاٹ","on":true},
    {"value":"BWF Islamabad","en":"BWF Islamabad","ur":"بی ڈبلیو ایف اسلام آباد","on":true}]')
on conflict (id) do nothing;

-- 2) Kya dakhla is waqt khula hai? Faisla database ki ghari karti hai, browser ki nahi.
--    Khula + closes_at guzar gaya = band. Band + opens_at guzar gaya = khula (closes_at tak).
create or replace function public.admission_open()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select (s.is_open or coalesce(s.opens_at <= now(), false)) and coalesce(s.closes_at > now(), true)
    from public.admission_settings s where s.id = 1), false);
$$;

-- Dakhla khula hai, aur ye class aur centre abhi fehrist mein "on" hain?
create or replace function public.admission_accepts(p_class text, p_centre text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.admission_open() and exists (
    select 1 from public.admission_settings s where s.id = 1
      and s.classes @> jsonb_build_array(jsonb_build_object('value', p_class, 'on', true))
      and s.centres @> jsonb_build_array(jsonb_build_object('value', p_centre, 'on', true)));
$$;

-- Website ke liye: sab kuch jo visitor ko dikhana hai (koi private cheez nahi)
create or replace function public.admission_state()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'open', public.admission_open(),
    -- Guzri hui tareekh nahi bhejte: wo apna kaam kar chuki
    'opens_at', case when s.opens_at > now() then s.opens_at end,
    'closes_at', case when s.closes_at > now() then s.closes_at end,
    -- Tareekh par khud khula ho to wo tareekh (Highlights patti: "from ...")
    'started_at', case when public.admission_open() and s.opens_at <= now() then s.opens_at end,
    'notice_open_en', s.notice_open_en, 'notice_open_ur', s.notice_open_ur,
    'notice_closed_en', s.notice_closed_en, 'notice_closed_ur', s.notice_closed_ur,
    'test_date', s.test_date, 'fee', s.fee, 'classes', s.classes, 'centres', s.centres,
    'show_on_home', s.show_on_home, 'revision', s.revision)
  from public.admission_settings s where s.id = 1;
$$;

revoke all on function public.admission_open(), public.admission_accepts(text, text), public.admission_state() from public;
grant execute on function public.admission_open(), public.admission_accepts(text, text), public.admission_state() to anon, authenticated;

-- 3) Pakka taala (restrictive): band ho to website ke baghair bhi darkhwast nahi aa sakti.
--    Purani "website can insert" policy waisi hi hai. Atiyat aur paigham par asar nahi.
drop policy if exists "only while admissions are open" on public.admissions;
create policy "only while admissions are open" on public.admissions as restrictive for insert to anon
  with check (public.admission_accepts(applying_class, test_centre));
