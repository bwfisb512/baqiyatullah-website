-- =====================================================================
--  DAKHLA KHOLNA / BAND KARNA (Admission settings)
--
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run". Dobara chalane se koi nuqsan nahi hota: settings
--  wahi rehti hain jo admin ne rakhi hain.
--  "admin.sql" aur "admission-update.sql" pehle chal chuki honi chahiye.
--
--  NAYI WEBSITE DEPLOY KARNE SE PEHLE CHALAYEIN. Dakhla shuru mein KHULA
--  hota hai, is liye jo form abhi live hai wo waise hi chalta rehta hai.
--
--  Koi table, column ya purani darkhwast badalti ya mitti nahi. Sirf class aur
--  test centre ki 2 pakki fehristein (CHECK) hat-ti hain: ab fehrist admin
--  panel se aati hai, aur neeche wali policy usi se jaanch karti hai.
-- =====================================================================

begin;

-- >>> ADMISSION SETTINGS (public hissa: yehi schema.sql mein bhi hai)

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

-- 3) Class aur centre ki pakki fehrist (CHECK) ki jagah sirf lambai. Purani rows waisi hi rehti hain.
alter table public.admissions drop constraint if exists admissions_applying_class_check;
alter table public.admissions add constraint admissions_applying_class_check check (length(applying_class) <= 50);
alter table public.admissions drop constraint if exists admissions_test_centre_check;
alter table public.admissions add constraint admissions_test_centre_check check (length(test_centre) <= 50);

-- 4) Pakka taala (restrictive): band ho to website ke baghair bhi darkhwast nahi aa sakti.
--    Purani "website can insert" policy waisi hi hai. Atiyat aur paigham par asar nahi.
drop policy if exists "only while admissions are open" on public.admissions;
create policy "only while admissions are open" on public.admissions as restrictive for insert to anon
  with check (public.admission_accepts(applying_class, test_centre));

-- <<< ADMISSION SETTINGS (public hissa khatam)

-- 5) Documents ka bhi yehi taala. Doosre buckets par asar nahi.
drop policy if exists "admission-documents only while open" on storage.objects;
create policy "admission-documents only while open" on storage.objects as restrictive for insert to anon
  with check (bucket_id <> 'admission-documents' or (select public.admission_open()));

-- 6) Har tabdeeli audit log mein: sirf wo khane jo badle, purani aur nayi value ke sath.
--    Trigger is liye ke dashboard se ki gayi tabdeeli bhi likhi jaye.
create or replace function private.on_admission_settings()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_changes jsonb;
begin
  select jsonb_object_agg(n.key, jsonb_build_object('from', o.value, 'to', n.value)) into v_changes
  from jsonb_each(to_jsonb(new)) n join jsonb_each(to_jsonb(old)) o on o.key = n.key
  where n.value is distinct from o.value and n.key not in ('revision', 'updated_at', 'updated_by');
  if v_changes is not null then
    perform private.write_audit('admission.settings', 'admission_settings', null, v_changes);
  end if;
  return null;
end $$;
revoke all on function private.on_admission_settings() from public, anon, authenticated;
drop trigger if exists admin_audit on public.admission_settings;
create trigger admin_audit after update on public.admission_settings
  for each row execute function private.on_admission_settings();

-- Class / centre ki fehrist ki jaanch. Purani value na hat sakti hai na badal sakti hai (sirf "off"),
-- kyun ke purani darkhwaston mein wahi likhi hai.
create or replace function private.clean_admission_list(p_new jsonb, p_old jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v_out jsonb;
begin
  if jsonb_typeof(p_new) is distinct from 'array' then raise exception 'bad_list'; end if;
  if jsonb_array_length(p_new) not between 1 and 30 then raise exception 'bad_list'; end if;
  if exists (select 1 from jsonb_array_elements(p_new) e where
      jsonb_typeof(e) is distinct from 'object'
      or coalesce(e ->> 'value', '') !~ '^[A-Za-z0-9][A-Za-z0-9 .-]{0,48}[A-Za-z0-9.]?$'
      or length(btrim(coalesce(e ->> 'en', ''))) not between 1 and 80
      or length(btrim(coalesce(e ->> 'ur', ''))) not between 1 and 80
      or jsonb_typeof(e -> 'on') is distinct from 'boolean') then raise exception 'bad_list'; end if;
  if (select count(distinct lower(e ->> 'value')) from jsonb_array_elements(p_new) e) <> jsonb_array_length(p_new) then
    raise exception 'same_value';
  end if;
  if not exists (select 1 from jsonb_array_elements(p_new) e where (e -> 'on') = 'true'::jsonb) then raise exception 'none_on'; end if;
  if exists (select 1 from jsonb_array_elements(p_old) o
      where not exists (select 1 from jsonb_array_elements(p_new) e where e ->> 'value' = o ->> 'value')) then
    raise exception 'value_removed';
  end if;
  select jsonb_agg(jsonb_build_object('value', e ->> 'value', 'en', btrim(e ->> 'en'), 'ur', btrim(e ->> 'ur'), 'on', e -> 'on') order by i)
    into v_out from jsonb_array_elements(p_new) with ordinality as x(e, i);
  return v_out;
end $$;
revoke all on function private.clean_admission_list(jsonb, jsonb) from public, anon, authenticated;

-- 7) Save: sirf owner. p_revision = jo settings owner ne screen par dekhi thin.
create or replace function public.admission_settings_save(p jsonb, p_revision integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_old public.admission_settings%rowtype;
  v_open boolean := (p ->> 'open')::boolean;
  v_opens timestamptz := (p ->> 'opens_at')::timestamptz;
  v_closes timestamptz := (p ->> 'closes_at')::timestamptz;
begin
  if not private.is_owner() then raise exception 'not_allowed'; end if;
  select * into v_old from public.admission_settings where id = 1 for update;
  if v_old.revision is distinct from p_revision then raise exception 'settings_changed'; end if;
  if v_open is null then raise exception 'bad_input'; end if;

  -- Guzri hui tareekh kabhi save nahi hoti: warna "band" karne ke baad purani tareekh dakhla khol deti
  if v_open then v_opens := null; end if;
  if v_opens <= now() or v_closes <= now() then raise exception 'past_date'; end if;
  if not v_open and v_closes is not null and (v_opens is null or v_closes <= v_opens) then raise exception 'bad_dates'; end if;
  -- Tareekh par khud khula tha aur khula hi rehna hai: shuru ki tareekh yaad rakhein (fee waghera badalne par na mite)
  if v_open and public.admission_open() and v_old.opens_at <= now() then v_opens := v_old.opens_at; end if;

  update public.admission_settings set
    is_open = v_open, opens_at = v_opens, closes_at = v_closes,
    notice_open_en = btrim(coalesce(p ->> 'notice_open_en', '')),
    notice_open_ur = btrim(coalesce(p ->> 'notice_open_ur', '')),
    notice_closed_en = btrim(coalesce(p ->> 'notice_closed_en', '')),
    notice_closed_ur = btrim(coalesce(p ->> 'notice_closed_ur', '')),
    test_date = (p ->> 'test_date')::date,
    fee = (p ->> 'fee')::integer,
    classes = private.clean_admission_list(p -> 'classes', v_old.classes),
    centres = private.clean_admission_list(p -> 'centres', v_old.centres),
    show_on_home = coalesce((p ->> 'show_on_home')::boolean, false),
    revision = v_old.revision + 1, updated_at = now(), updated_by = auth.uid()
  where id = 1;
  return public.admission_state();
end $$;
revoke all on function public.admission_settings_save(jsonb, integer) from public, anon, authenticated;
grant execute on function public.admission_settings_save(jsonb, integer) to authenticated;

commit;

-- API ko naye functions ka batana
notify pgrst, 'reload schema';
