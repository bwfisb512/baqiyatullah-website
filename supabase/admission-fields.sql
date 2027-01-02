-- =====================================================================
--  DAKHLA FORM KE NAYE KHANE (pehle se bane hue database ke liye)
--
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run". Dobara chalane se koi nuqsan nahi hota.
--  Tarteeb: admission-update.sql, admission-settings.sql, highlights.sql, phir ye.
--
--  NAYI WEBSITE DEPLOY KARNE SE PEHLE CHALAYEIN, warna naya form save nahi hoga.
--  Jo form abhi live hai wo is ke baad bhi waise hi chalta hai: sirf khali
--  (nullable) columns aate hain. Koi policy, function ya purani row nahi badalti.
--
--  Pehle se maujood columns jo ab dobara istemal hote hain:
--  previous_school, guardian_relation, guardian_cnic.
-- =====================================================================

begin;

alter table public.admissions
  add column if not exists gender text check (gender in ('Male', 'Female')),
  add column if not exists religion text check (length(religion) <= 100),
  add column if not exists father_cnic text check (length(father_cnic) <= 30),
  add column if not exists mother_status text check (mother_status in ('Alive', 'Deceased')),
  add column if not exists father_death_date date,
  add column if not exists mother_death_date date,
  add column if not exists last_class text check (length(last_class) <= 100);

commit;

-- API ko naye columns ka batana
notify pgrst, 'reload schema';
