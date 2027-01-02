-- =====================================================================
--  HIGHLIGHTS PATTI: "Admissions are open from ..." ki shuru wali tareekh
--
--  Supabase dashboard > SQL Editor > New query > ye poori file paste
--  karein > "Run". Dobara chalane se koi nuqsan nahi hota.
--  "admission-settings.sql" PEHLE chal chuki honi chahiye.
--
--  Sirf 2 functions ka naya version: admission_state (ab "started_at" bhi deta hai) aur
--  admission_settings_save (khud khulne wali tareekh yaad rakhta hai). Koi table, policy, setting ya
--  darkhwast nahi badalti. Captions ke liye SQL nahi chahiye: wo content tables mein jati hain.
--  Yehi functions admission-settings.sql aur admin.sql mein bhi hain: sab ko ek jaisa rakhein.
-- =====================================================================

begin;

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

revoke all on function public.admission_state() from public;
grant execute on function public.admission_state() to anon, authenticated;

-- Save: sirf owner. p_revision = jo settings owner ne screen par dekhi thin.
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

-- API ko naye version ka batana
notify pgrst, 'reload schema';
