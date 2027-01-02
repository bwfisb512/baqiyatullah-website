-- =====================================================================
--  BWF ADMIN PANEL ka database
--
--  PEHLE "schema.sql" chali honi chahiye (purane database par us ke bajaye
--  "admission-update.sql"). Phir:
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run". Dobara chalane se koi nuqsan nahi hota.
--
--  Ye file koi purani table, column ya data NAHI mitati.
--
--  ---------------------------------------------------------------------
--  FILE CHALANE KE BAAD (sirf pehli dafa)
--  ---------------------------------------------------------------------
--  1) Public sign-up band karein:
--     Authentication > Sign In / Providers > "Allow new users to sign up" = OFF
--
--  2) Pehla owner account:
--     Authentication > Users > Add user > Create new user
--     email + mazboot password likhein, "Auto Confirm User" ON rakhein.
--
--  3) SQL Editor mein ye chalayein (email apni likhein):
--
--       insert into public.admins (user_id, email, full_name, role)
--       select id, lower(email), 'Owner', 'owner'
--       from auth.users where lower(email) = lower('owner@example.com')
--       on conflict (user_id) do nothing;
--
--     "Success. 1 row" ka matlab: owner ban gaya. 0 rows = email ghalat hai.
--     Is ke baad baqi log /admin/users se add hote hain.
-- =====================================================================

begin;

-- "private" schema: madadgar functions. API (browser) se in tak rasta nahi hai.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
grant usage on schema public to anon, authenticated;

-- =====================================================================
--  1) TABLES
-- =====================================================================

-- Admin log. Sirf login hona kaafi nahi: yahan naam hona zaroori hai.
create table if not exists public.admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null default '',
  role        text not null check (role in ('owner', 'editor')),
  created_at  timestamptz not null default now(),
  created_by  uuid
);

-- Website ka mawad: har hissa (section) ek row, dono zabanein sath.
-- Draft aur published alag tables mein hain, taa ke draft ghalti se bhi public na ho.
create table if not exists public.content_drafts (
  section     text primary key check (section ~ '^[a-z][a-z0-9_]{0,39}$'),
  data        jsonb not null check (jsonb_typeof(data) = 'object' and length(data::text) <= 500000),
  revision    integer not null default 1,
  updated_at  timestamptz not null default now(),
  updated_by  uuid
);

create table if not exists public.content_versions (
  id                bigint generated always as identity primary key,
  section           text not null,
  data              jsonb not null,
  created_at        timestamptz not null default now(),
  created_by        uuid,
  created_by_email  text
);
create index if not exists content_versions_section_idx on public.content_versions (section, id desc);

create table if not exists public.content_published (
  section       text primary key,
  data          jsonb not null,
  version_id    bigint not null references public.content_versions (id),
  published_at  timestamptz not null default now()
);

-- Upload ki hui tasveerein aur unka alt text
create table if not exists public.media (
  id          uuid primary key default gen_random_uuid(),
  path        text not null unique check (path ~ '^[a-z0-9-]{1,80}\.(jpg|png|webp)$'),
  alt_en      text not null default '' check (length(alt_en) <= 300),
  alt_ur      text not null default '' check (length(alt_ur) <= 300),
  width       integer check (width > 0),
  height      integer check (height > 0),
  bytes       integer check (bytes > 0),
  created_at  timestamptz not null default now(),
  created_by  uuid
);

-- Dakhle par admin ke apne notes. Alag table is liye ke website (anon) admissions
-- mein insert kar sakti hai: wahan column hota to koi bhi usay bhar deta.
create table if not exists public.admission_notes (
  id            bigint generated always as identity primary key,
  admission_id  bigint not null references public.admissions (id) on delete cascade,
  note          text not null check (length(btrim(note)) between 1 and 4000),
  created_at    timestamptz not null default now(),
  created_by    uuid,
  author_email  text
);
create index if not exists admission_notes_admission_idx on public.admission_notes (admission_id);

-- Paigham parha gaya / archive hua. Row nahi hai = naya paigham.
create table if not exists public.message_state (
  message_id   bigint primary key references public.messages (id) on delete cascade,
  read_at      timestamptz,
  archived_at  timestamptz
);

-- Kis ne, kab, kya badla. Bachon ki zaati maloomat yahan kabhi nahi aati.
create table if not exists public.audit_log (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  actor_id     uuid,
  actor_email  text,
  action       text not null,
  target_type  text not null,
  target_id    text,
  details      jsonb not null default '{}'::jsonb
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);

-- =====================================================================
--  2) MADADGAR FUNCTIONS (ijazat ki jaanch)
-- =====================================================================

create or replace function private.admin_role()
returns text language sql stable security definer set search_path = '' as $$
  select role from public.admins where user_id = (select auth.uid());
$$;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select private.admin_role() is not null;
$$;

create or replace function private.is_owner()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(private.admin_role() = 'owner', false);
$$;

-- Bank / wallet ("payment") sirf owner. Baqi mawad owner aur editor dono.
create or replace function private.can_edit_section(p_section text)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when p_section = 'payment' then private.is_owner() else private.is_admin() end;
$$;

-- Kya pichhle 5 minute mein password daal kar login hua hai?
create or replace function private.recent_password()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from jsonb_array_elements(
      case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end
    ) as e
    where e ->> 'method' = 'password'
      and (e ->> 'timestamp')::numeric > extract(epoch from now()) - 300
  );
$$;

create or replace function private.write_audit(p_action text, p_type text, p_id text, p_details jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor_id, actor_email, action, target_type, target_id, details)
  values (
    auth.uid(),
    coalesce((select email from public.admins where user_id = auth.uid()), auth.jwt() ->> 'email', 'supabase dashboard'),
    p_action, p_type, p_id, coalesce(p_details, '{}'::jsonb)
  );
$$;

-- =====================================================================
--  3) TRIGGERS (khud chalne wale: audit log aur "kis ne kiya")
-- =====================================================================

create or replace function private.on_admission_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    perform private.write_audit('admission.status', 'admission', new.id::text,
      jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return null;
end $$;

create or replace function private.on_donation_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.verified is distinct from old.verified then
    perform private.write_audit('donation.verified', 'donation', new.id::text,
      jsonb_build_object('from', old.verified, 'to', new.verified));
  end if;
  return null;
end $$;

-- Note kis ne likha: browser se aayi value par bharosa nahi, khud bharte hain
create or replace function private.stamp_admission_note()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.created_at := now();
  new.created_by := auth.uid();
  new.author_email := (select email from public.admins where user_id = auth.uid());
  return new;
end $$;

-- Note ka text log mein NAHI jata, sirf ye ke note likha / mitaya gaya
create or replace function private.on_admission_note()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.write_audit('admission.note_added', 'admission', new.admission_id::text, null);
  else
    perform private.write_audit('admission.note_deleted', 'admission', old.admission_id::text, null);
  end if;
  return null;
end $$;

create or replace function private.on_message_state()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.write_audit('message.state', 'message', new.message_id::text,
    jsonb_build_object('read', new.read_at is not null, 'archived', new.archived_at is not null));
  return null;
end $$;

create or replace function private.on_admin_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.write_audit('admin.added', 'admin', new.user_id::text,
      jsonb_build_object('email', new.email, 'role', new.role));
  elsif tg_op = 'UPDATE' then
    if new.role is distinct from old.role then
      perform private.write_audit('admin.role', 'admin', new.user_id::text,
        jsonb_build_object('email', new.email, 'from', old.role, 'to', new.role));
    end if;
  else
    perform private.write_audit('admin.removed', 'admin', old.user_id::text,
      jsonb_build_object('email', old.email, 'role', old.role));
  end if;
  return null;
end $$;

create or replace function private.stamp_draft()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.revision := case when tg_op = 'UPDATE' then old.revision + 1 else 1 end;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

create or replace function private.on_draft_save()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.write_audit('content.draft_saved', 'content', new.section, null);
  return null;
end $$;

create or replace function private.on_version_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.write_audit('content.published', 'content', new.section,
    jsonb_build_object('version', new.id));
  return null;
end $$;

create or replace function private.stamp_media()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.created_at := now();
  new.created_by := auth.uid();
  return new;
end $$;

create or replace function private.on_media_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform private.write_audit('media.deleted', 'media', old.path, null);
  else
    perform private.write_audit(case tg_op when 'INSERT' then 'media.uploaded' else 'media.alt_changed' end,
      'media', new.path, null);
  end if;
  return null;
end $$;

drop trigger if exists admin_audit on public.admissions;
create trigger admin_audit after update on public.admissions
  for each row execute function private.on_admission_update();

drop trigger if exists admin_audit on public.donations;
create trigger admin_audit after update on public.donations
  for each row execute function private.on_donation_update();

drop trigger if exists stamp on public.admission_notes;
create trigger stamp before insert on public.admission_notes
  for each row execute function private.stamp_admission_note();
drop trigger if exists admin_audit on public.admission_notes;
create trigger admin_audit after insert or delete on public.admission_notes
  for each row execute function private.on_admission_note();

drop trigger if exists admin_audit on public.message_state;
create trigger admin_audit after insert or update on public.message_state
  for each row execute function private.on_message_state();

drop trigger if exists admin_audit on public.admins;
create trigger admin_audit after insert or update or delete on public.admins
  for each row execute function private.on_admin_change();

drop trigger if exists stamp on public.content_drafts;
create trigger stamp before insert or update on public.content_drafts
  for each row execute function private.stamp_draft();
drop trigger if exists admin_audit on public.content_drafts;
create trigger admin_audit after insert or update on public.content_drafts
  for each row execute function private.on_draft_save();

drop trigger if exists admin_audit on public.content_versions;
create trigger admin_audit after insert on public.content_versions
  for each row execute function private.on_version_insert();

drop trigger if exists stamp on public.media;
create trigger stamp before insert on public.media
  for each row execute function private.stamp_media();
drop trigger if exists admin_audit on public.media;
create trigger admin_audit after insert or update or delete on public.media
  for each row execute function private.on_media_change();

-- =====================================================================
--  4) ROW LEVEL SECURITY
-- =====================================================================
alter table public.admissions        enable row level security;
alter table public.donations         enable row level security;
alter table public.messages          enable row level security;
alter table public.admins            enable row level security;
alter table public.content_drafts    enable row level security;
alter table public.content_versions  enable row level security;
alter table public.content_published enable row level security;
alter table public.media             enable row level security;
alter table public.admission_notes   enable row level security;
alter table public.message_state     enable row level security;
alter table public.audit_log         enable row level security;

-- Dakhle: sirf owner. Badal sirf "status" sakta hai (neeche grant dekhein).
drop policy if exists "owner can read" on public.admissions;
create policy "owner can read" on public.admissions for select to authenticated
  using ((select private.is_owner()));
drop policy if exists "owner can update" on public.admissions;
create policy "owner can update" on public.admissions for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()) and status in ('Pending', 'Approved', 'Rejected', 'Waiting'));

drop policy if exists "owner can read" on public.donations;
create policy "owner can read" on public.donations for select to authenticated
  using ((select private.is_owner()));
drop policy if exists "owner can update" on public.donations;
create policy "owner can update" on public.donations for update to authenticated
  using ((select private.is_owner())) with check ((select private.is_owner()));

drop policy if exists "owner can read" on public.messages;
create policy "owner can read" on public.messages for select to authenticated
  using ((select private.is_owner()));

drop policy if exists "owner can read" on public.admission_notes;
create policy "owner can read" on public.admission_notes for select to authenticated
  using ((select private.is_owner()));
drop policy if exists "owner can insert" on public.admission_notes;
create policy "owner can insert" on public.admission_notes for insert to authenticated
  with check ((select private.is_owner()));
drop policy if exists "owner can delete" on public.admission_notes;
create policy "owner can delete" on public.admission_notes for delete to authenticated
  using ((select private.is_owner()));

drop policy if exists "owner can read" on public.message_state;
create policy "owner can read" on public.message_state for select to authenticated
  using ((select private.is_owner()));
drop policy if exists "owner can insert" on public.message_state;
create policy "owner can insert" on public.message_state for insert to authenticated
  with check ((select private.is_owner()));
drop policy if exists "owner can update" on public.message_state;
create policy "owner can update" on public.message_state for update to authenticated
  using ((select private.is_owner())) with check ((select private.is_owner()));

-- Admin apni row dekh sakta hai, owner sab ki. Tabdeeli sirf neeche wale functions se.
drop policy if exists "read self or owner" on public.admins;
create policy "read self or owner" on public.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_owner()));

drop policy if exists "owner can read" on public.audit_log;
create policy "owner can read" on public.audit_log for select to authenticated
  using ((select private.is_owner()));

-- Mawad: published sab ke liye, draft aur purane versions sirf admins ke liye
drop policy if exists "everyone can read" on public.content_published;
create policy "everyone can read" on public.content_published for select to anon, authenticated
  using (true);

drop policy if exists "admin can read" on public.content_versions;
create policy "admin can read" on public.content_versions for select to authenticated
  using (private.can_edit_section(section));

drop policy if exists "admin can read" on public.content_drafts;
create policy "admin can read" on public.content_drafts for select to authenticated
  using (private.can_edit_section(section));
drop policy if exists "admin can insert" on public.content_drafts;
create policy "admin can insert" on public.content_drafts for insert to authenticated
  with check (private.can_edit_section(section));
drop policy if exists "admin can update" on public.content_drafts;
create policy "admin can update" on public.content_drafts for update to authenticated
  using (private.can_edit_section(section)) with check (private.can_edit_section(section));
drop policy if exists "admin can delete" on public.content_drafts;
create policy "admin can delete" on public.content_drafts for delete to authenticated
  using (private.can_edit_section(section));

drop policy if exists "everyone can read" on public.media;
create policy "everyone can read" on public.media for select to anon, authenticated
  using (true);
drop policy if exists "admin can insert" on public.media;
create policy "admin can insert" on public.media for insert to authenticated
  with check ((select private.is_admin()));
drop policy if exists "admin can update" on public.media;
create policy "admin can update" on public.media for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "admin can delete" on public.media;
create policy "admin can delete" on public.media for delete to authenticated
  using ((select private.is_admin()));

-- =====================================================================
--  5) GRANTS: pehle sab ijazat wapas, phir sirf zaroori wali
-- =====================================================================
revoke all on public.admins, public.content_drafts, public.content_versions, public.content_published,
  public.media, public.admission_notes, public.message_state, public.audit_log
  from public, anon, authenticated;

-- Purani teen tables: anon ka INSERT waisa hi rehta hai, baqi kuch ho to band
revoke select, update, delete, truncate, references, trigger
  on public.admissions, public.donations, public.messages from anon;
revoke all on public.admissions, public.donations, public.messages from authenticated;

grant select on public.admissions, public.donations, public.messages to authenticated;
grant update (status)   on public.admissions to authenticated;
grant update (verified) on public.donations  to authenticated;

grant select, delete on public.admission_notes to authenticated;
grant insert (admission_id, note) on public.admission_notes to authenticated;
grant select on public.message_state to authenticated;
grant insert (message_id, read_at, archived_at), update (message_id, read_at, archived_at)
  on public.message_state to authenticated;

grant select on public.admins, public.audit_log, public.content_versions to authenticated;

grant select, delete on public.content_drafts to authenticated;
grant insert (section, data), update (section, data) on public.content_drafts to authenticated;

grant select on public.content_published to anon, authenticated;

grant select (id, path, alt_en, alt_ur, width, height) on public.media to anon;
grant select, delete on public.media to authenticated;
grant insert (path, alt_en, alt_ur, width, height, bytes), update (alt_en, alt_ur)
  on public.media to authenticated;

-- =====================================================================
--  6) ADMIN PANEL KE FUNCTIONS (API se chalte hain)
-- =====================================================================

-- ---- Admin log (sirf owner). Koi apna role khud nahi badal sakta. ----
create or replace function public.admin_add(p_email text, p_name text, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not private.is_owner() then raise exception 'not_allowed'; end if;
  if p_role is null or p_role not in ('owner', 'editor') then raise exception 'bad_role'; end if;
  -- Sirf tasdeeq shuda (confirmed) email: koi doosre ke email se account bana kar na aa jaye
  select id into v_id from auth.users
    where lower(email) = lower(btrim(p_email)) and email_confirmed_at is not null;
  if v_id is null then raise exception 'no_such_user'; end if;
  if exists (select 1 from public.admins where user_id = v_id) then raise exception 'already_admin'; end if;
  insert into public.admins (user_id, email, full_name, role, created_by)
  values (v_id, lower(btrim(p_email)), left(btrim(coalesce(p_name, '')), 100), p_role, auth.uid());
end $$;

create or replace function public.admin_set_role(p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- Lock: do owner ek hi waqt mein ek doosre ko na hata dein (kam az kam ek owner hamesha rahe)
  lock table public.admins in share row exclusive mode;
  if not private.is_owner() then raise exception 'not_allowed'; end if;
  if p_role is null or p_role not in ('owner', 'editor') then raise exception 'bad_role'; end if;
  if p_user = auth.uid() then raise exception 'not_self'; end if;
  update public.admins set role = p_role where user_id = p_user;
  if not found then raise exception 'no_such_user'; end if;
end $$;

create or replace function public.admin_remove(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  lock table public.admins in share row exclusive mode;
  if not private.is_owner() then raise exception 'not_allowed'; end if;
  if p_user = auth.uid() then raise exception 'not_self'; end if;
  delete from public.admins where user_id = p_user;
  if not found then raise exception 'no_such_user'; end if;
end $$;

-- ---- Publish: draft ko live karna + version mehfooz karna, sab ek sath ----
-- p_revision = wo draft jo admin ne screen par dekha. Beech mein kisi aur ne badla to ruk jata hai.
create or replace function public.publish_section(p_section text, p_revision integer)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_draft public.content_drafts%rowtype;
  v_version bigint;
begin
  if not coalesce(private.can_edit_section(p_section), false) then raise exception 'not_allowed'; end if;
  if p_section = 'payment' and not private.recent_password() then raise exception 'password_required'; end if;

  select * into v_draft from public.content_drafts where section = p_section for update;
  if not found then raise exception 'no_draft'; end if;
  if v_draft.revision is distinct from p_revision then raise exception 'draft_changed'; end if;

  insert into public.content_versions (section, data, created_by, created_by_email)
  values (p_section, v_draft.data, auth.uid(), (select email from public.admins where user_id = auth.uid()))
  returning id into v_version;

  insert into public.content_published (section, data, version_id, published_at)
  values (p_section, v_draft.data, v_version, now())
  on conflict (section) do update
    set data = excluded.data, version_id = excluded.version_id, published_at = excluded.published_at;

  delete from public.content_drafts where section = p_section;
  return v_version;
end $$;

-- ---- Talash. "security invoker": upar wali RLS yahan bhi lagti hai. ----
-- Function (POST) is liye ke talash kiye gaye naam URL ya logs mein na aayen.
create or replace function public.search_admissions(
  p_query text default '', p_status text default null, p_from date default null, p_to date default null,
  p_limit integer default 25, p_offset integer default 0)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with hits as (
    select a.* from public.admissions a
    where (p_status is null or a.status = p_status)
      and (p_from is null or a.created_at >= p_from::timestamp at time zone 'Asia/Karachi')
      and (p_to is null or a.created_at < (p_to + 1)::timestamp at time zone 'Asia/Karachi')
      and (btrim(coalesce(p_query, '')) = '' or position(lower(btrim(p_query)) in lower(concat_ws(' ',
        a.tracking_no, a.student_name, a.father_name, a.guardian_name, a.guardian_phone))) > 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from hits),
    'rows', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from (
      select * from hits order by id desc
      limit least(greatest(coalesce(p_limit, 25), 1), 5000) offset greatest(coalesce(p_offset, 0), 0)) p), '[]'::jsonb));
$$;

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

create or replace function public.search_donations(
  p_query text default '', p_verified boolean default null, p_type text default null,
  p_from date default null, p_to date default null,
  p_limit integer default 25, p_offset integer default 0)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with hits as (
    select d.* from public.donations d
    where (p_verified is null or d.verified = p_verified)
      and (p_type is null or d.donation_type = p_type)
      and (p_from is null or d.created_at >= p_from::timestamp at time zone 'Asia/Karachi')
      and (p_to is null or d.created_at < (p_to + 1)::timestamp at time zone 'Asia/Karachi')
      and (btrim(coalesce(p_query, '')) = '' or position(lower(btrim(p_query)) in lower(concat_ws(' ',
        d.donor_name, d.phone, d.email, d.city, d.reference))) > 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from hits),
    'rows', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from (
      select * from hits order by id desc
      limit least(greatest(coalesce(p_limit, 25), 1), 5000) offset greatest(coalesce(p_offset, 0), 0)) p), '[]'::jsonb));
$$;

-- p_view: 'inbox' (archive nahi), 'unread' ya 'archived'
create or replace function public.search_messages(
  p_query text default '', p_view text default 'inbox',
  p_limit integer default 25, p_offset integer default 0)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with hits as (
    select m.*, s.read_at, s.archived_at
    from public.messages m left join public.message_state s on s.message_id = m.id
    where (case p_view
        when 'archived' then s.archived_at is not null
        when 'unread' then s.archived_at is null and s.read_at is null
        else s.archived_at is null end)
      and (btrim(coalesce(p_query, '')) = '' or position(lower(btrim(p_query)) in lower(concat_ws(' ',
        m.name, m.phone, m.email, m.message))) > 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from hits),
    'rows', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from (
      select * from hits order by id desc
      limit least(greatest(coalesce(p_limit, 25), 1), 5000) offset greatest(coalesce(p_offset, 0), 0)) p), '[]'::jsonb));
$$;

-- Dashboard ki ginti. Editor ko (RLS ki wajah se) sab 0 milta hai.
create or replace function public.admin_counts()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'admissions', (select count(*) from public.admissions where status = 'Pending'),
    'donations', (select count(*) from public.donations where not verified),
    'messages', (select count(*) from public.messages m
      left join public.message_state s on s.message_id = m.id
      where s.read_at is null and s.archived_at is null));
$$;

-- CSV export ka indraaj (kis ne kab data nikala)
create or replace function public.log_export(p_kind text, p_rows integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_owner() then raise exception 'not_allowed'; end if;
  if p_kind is null or p_kind not in ('admissions', 'donations') then raise exception 'bad_kind'; end if;
  perform private.write_audit('export.csv', p_kind, null, jsonb_build_object('rows', p_rows));
end $$;

-- Functions ki ijazat: pehle sab band, phir sirf login walon ko (andar role ki jaanch hai)
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin(), private.is_owner(), private.can_edit_section(text) to authenticated;

revoke all on function
  public.admin_add(text, text, text),
  public.admin_set_role(uuid, text),
  public.admin_remove(uuid),
  public.publish_section(text, integer),
  public.search_admissions(text, text, date, date, integer, integer),
  public.search_admission_forms(text, text, date, date, text, text, integer, integer),
  public.search_donations(text, boolean, text, date, date, integer, integer),
  public.search_messages(text, text, integer, integer),
  public.admin_counts(),
  public.log_export(text, integer)
  from public, anon, authenticated;
grant execute on function
  public.admin_add(text, text, text),
  public.admin_set_role(uuid, text),
  public.admin_remove(uuid),
  public.publish_section(text, integer),
  public.search_admissions(text, text, date, date, integer, integer),
  public.search_admission_forms(text, text, date, date, text, text, integer, integer),
  public.search_donations(text, boolean, text, date, date, integer, integer),
  public.search_messages(text, text, integer, integer),
  public.admin_counts(),
  public.log_export(text, integer)
  to authenticated;

-- =====================================================================
--  7) TASVEERON KI JAGAH (Storage): sirf JPG / PNG / WebP, 5 MB tak
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Tasveer ka link sab khol sakte hain, magar list dekhna / upload / delete sirf admin.
-- Update ki policy jaan boojh kar nahi: "replace" hamesha nayi file banata hai.
drop policy if exists "site-media admin read" on storage.objects;
create policy "site-media admin read" on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));
drop policy if exists "site-media admin insert" on storage.objects;
create policy "site-media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (select private.is_admin())
    and name ~ '^[a-z0-9-]{1,80}\.(jpg|png|webp)$');
drop policy if exists "site-media admin delete" on storage.objects;
create policy "site-media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));

-- =====================================================================
--  8) DAKHLE KE DOCUMENTS (Storage): PRIVATE, JPG / PNG / PDF, 10 MB tak
--     Bachon ka hassas data: ye bucket kabhi public na karein.
-- =====================================================================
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

-- =====================================================================
--  9) DAKHLA KHOLNA / BAND KARNA
--     Ye poora hissa "admission-settings.sql" jaisa hi hai: dono ko ek jaisa rakhein.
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

-- 3) Class aur centre ki pakki fehrist (CHECK) ki jagah sirf lambai. Purani rows waisi hi rehti hain.
alter table public.admissions drop constraint if exists admissions_applying_class_check;
alter table public.admissions add constraint admissions_applying_class_check check (length(applying_class) <= 50);
alter table public.admissions drop constraint if exists admissions_test_centre_check;
alter table public.admissions add constraint admissions_test_centre_check check (length(test_centre) <= 50);

-- Dakhla form ke naye khane: "admission-fields.sql" jaisa hi.
alter table public.admissions
  add column if not exists gender text check (gender in ('Male', 'Female')),
  add column if not exists religion text check (length(religion) <= 100),
  add column if not exists father_cnic text check (length(father_cnic) <= 30),
  add column if not exists mother_status text check (mother_status in ('Alive', 'Deceased')),
  add column if not exists father_death_date date,
  add column if not exists mother_death_date date,
  add column if not exists last_class text check (length(last_class) <= 100);

-- 4) Pakka taala (restrictive): band ho to website ke baghair bhi darkhwast nahi aa sakti.
--    Purani "website can insert" policy waisi hi hai. Atiyat aur paigham par asar nahi.
drop policy if exists "only while admissions are open" on public.admissions;
create policy "only while admissions are open" on public.admissions as restrictive for insert to anon
  with check (public.admission_accepts(applying_class, test_centre));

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

-- API ko nayi tables aur functions ka batana
notify pgrst, 'reload schema';
