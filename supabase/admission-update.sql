-- =====================================================================
--  DAKHLA FORM KI UPDATE (pehle se bane hue database ke liye)
--
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run". Dobara chalane se koi nuqsan nahi hota.
--  "schema.sql" aur "admin.sql" pehle chal chuki honi chahiye.
--
--  NAYI WEBSITE DEPLOY KARNE SE PEHLE CHALAYEIN. Jo form abhi live hai wo
--  is ke baad bhi waise hi chalta hai: sirf naye, khali (nullable) columns
--  aate hain. Koi table, column ya purani row badalti ya mitti nahi.
-- =====================================================================

begin;

-- 1) Naye columns
alter table public.admissions
  add column if not exists applying_class text check (applying_class in ('5th', '6th')),
  add column if not exists test_centre text check (test_centre in ('Skardu', 'Gilgit', 'Parachinar', 'Kohat', 'BWF Islamabad')),
  add column if not exists nationality text check (length(nationality) <= 100),
  add column if not exists b_form_no text check (length(b_form_no) <= 30),
  add column if not exists whatsapp_no text check (length(whatsapp_no) <= 30),
  add column if not exists transaction_id text check (length(transaction_id) <= 100),
  add column if not exists declaration_accepted boolean,
  add column if not exists submission_id uuid unique,
  add column if not exists receipt_path text check (receipt_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/receipt\.(jpg|png|pdf)$'),
  add column if not exists death_certificate_path text check (death_certificate_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/death-certificate\.(jpg|png|pdf)$'),
  add column if not exists photo_path text check (photo_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/photo\.(jpg|png)$'),
  add column if not exists guardian_cnic_path text check (guardian_cnic_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/guardian-cnic\.(jpg|png|pdf)$');

-- 2) Admin panel ki talash
-- Class aur test centre ke filter ke sath. Purani search_admissions waisi hi hai, taa ke
-- pehle se live admin panel bhi chalta rahe.
create or replace function public.search_admission_forms(
  p_query text default '', p_status text default null, p_from date default null, p_to date default null,
  p_class text default null, p_centre text default null,
  p_limit integer default 25, p_offset integer default 0)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with hits as (
    select a.* from public.admissions a
    where (p_status is null or a.status = p_status)
      and (p_class is null or a.applying_class = p_class)
      and (p_centre is null or a.test_centre = p_centre)
      and (p_from is null or a.created_at >= p_from::timestamp at time zone 'Asia/Karachi')
      and (p_to is null or a.created_at < (p_to + 1)::timestamp at time zone 'Asia/Karachi')
      and (btrim(coalesce(p_query, '')) = '' or position(lower(btrim(p_query)) in lower(concat_ws(' ',
        a.tracking_no, a.student_name, a.father_name, a.guardian_name, a.guardian_phone, a.whatsapp_no))) > 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from hits),
    'rows', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from (
      select * from hits order by id desc
      limit least(greatest(coalesce(p_limit, 25), 1), 5000) offset greatest(coalesce(p_offset, 0), 0)) p), '[]'::jsonb));
$$;

revoke all on function public.search_admission_forms(text, text, date, date, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.search_admission_forms(text, text, date, date, text, text, integer, integer) to authenticated;

-- 3) Documents ki PRIVATE jagah (Storage)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('admission-documents', 'admission-documents', false, 10485760, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Website (anon) sirf NAYI file daal sakti hai, aur sirf is shakal mein: random-uuid/receipt.jpg
-- anon ke liye select / update / delete ki koi policy nahi: na dekhna, na list, na badalna, na mitana.
drop policy if exists "admission-documents website insert" on storage.objects;
create policy "admission-documents website insert" on storage.objects for insert to anon
  with check (bucket_id = 'admission-documents'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/(photo\.(jpg|png)|(receipt|death-certificate|guardian-cnic)\.(jpg|png|pdf))$');
-- Dekhna: sirf owner. Editor aur aam login walon ke liye kuch nahi.
drop policy if exists "admission-documents owner read" on storage.objects;
create policy "admission-documents owner read" on storage.objects for select to authenticated
  using (bucket_id = 'admission-documents' and (select private.is_owner()));

-- Do pakke taale (restrictive): kal ko koi khuli policy ghalti se ban jaye (jaise dashboard se
-- "sab files parh sakte hain") tab bhi ye documents band rehte hain. Doosre buckets par asar nahi.
drop policy if exists "admission-documents lock anon" on storage.objects;
create policy "admission-documents lock anon" on storage.objects as restrictive for select to anon
  using (bucket_id <> 'admission-documents');
drop policy if exists "admission-documents lock login" on storage.objects;
create policy "admission-documents lock login" on storage.objects as restrictive for select to authenticated
  using (bucket_id <> 'admission-documents' or (select private.is_owner()));

commit;

-- API ko naye columns aur function ka batana
notify pgrst, 'reload schema';
