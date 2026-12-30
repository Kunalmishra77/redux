-- CR-002 phase 6 (D39) — an area's dealer as REDUX's Authorised Service Partner (BR-F6).
--
--   * a partner is a contractor with a signed agreement, so visits, payouts and margin work as they do
--   * linked to a surveyor login, the same person also surveys, and is offered first for a booking in
--     their city; REDUX still approves every on-site survey before a quote goes out (BR-S12)

alter table public.contractors
  add column partner_since   date,
  add column partner_user_id uuid references public.profiles(id),
  add constraint contractor_partner_login check (partner_user_id is null or partner_since is not null);
create unique index contractors_partner_user_idx on public.contractors (partner_user_id) where partner_user_id is not null;

insert into public.settings (key, value, description) values
  ('partner_suggest_after', '5', 'Won customers in a city after which the area screen suggests appointing an Authorised Service Partner')
on conflict (key) do nothing;

-- Authorising and ending go through the functions, so BR-F6 cannot be skipped by a plain update
create or replace function public.guard_partner() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.partner_since, new.partner_user_id) is distinct from
     (case when tg_op = 'UPDATE' then old.partner_since end, case when tg_op = 'UPDATE' then old.partner_user_id end)
     and coalesce(current_setting('redux.partner', true), '') <> 'on' and not public.is_system_caller() then
    raise exception 'A partner is authorised from the partner form (BR-F6)' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger trg_contractors_partner before insert or update on public.contractors
  for each row execute function public.guard_partner();

-- p_user: the partner's surveyor login, if they also survey
create or replace function public.authorise_partner(p_contractor uuid, p_since date, p_user uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare k public.contractors%rowtype;
begin
  if not public.is_system_caller() and not coalesce(public.current_role_is('super_admin'), false) then
    raise exception 'Only the Super Admin authorises a partner' using errcode = '42501';
  end if;
  select * into k from public.contractors where id = p_contractor for update;
  if not found then raise exception 'Contractor not found' using errcode = 'P0002'; end if;
  if not k.is_active then raise exception 'Activate the contractor first (BR-F6)' using errcode = '22023'; end if;
  if k.document_path is null then raise exception 'Upload the signed agreement first (BR-F6)' using errcode = '23514'; end if;
  if k.default_payout is null then raise exception 'Set the usual payout first (BR-F6)' using errcode = '23514'; end if;
  if p_since is null or p_since > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Choose the day the agreement started (BR-F6)' using errcode = '23514'; end if;
  if p_user is not null then
    if not exists (select 1 from public.profiles pr join public.user_roles r on r.user_id = pr.id and r.role = 'surveyor' where pr.id = p_user and pr.is_active) then
      raise exception 'The login must be an active surveyor (BR-F6)' using errcode = '23514';
    end if;
    if exists (select 1 from public.contractors where partner_user_id = p_user and id <> p_contractor) then
      raise exception 'That login belongs to another partner (BR-F6)' using errcode = '23505';
    end if;
  end if;
  perform set_config('redux.partner', 'on', true);
  update public.contractors set partner_since = p_since, partner_user_id = p_user where id = p_contractor;
  perform set_config('redux.partner', '', true);
end $$;
revoke execute on function public.authorise_partner(uuid, date, uuid) from public, anon;
grant execute on function public.authorise_partner(uuid, date, uuid) to authenticated;

-- They stay a contractor: visits already planned and payouts owed do not change
create or replace function public.end_partner(p_contractor uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_system_caller() and not coalesce(public.current_role_is('super_admin'), false) then
    raise exception 'Only the Super Admin ends a partnership' using errcode = '42501';
  end if;
  perform set_config('redux.partner', 'on', true);
  update public.contractors set partner_since = null, partner_user_id = null where id = p_contractor and partner_since is not null;
  if not found then raise exception 'This contractor is not a partner (BR-F6)' using errcode = '22023'; end if;
  perform set_config('redux.partner', '', true);
end $$;
revoke execute on function public.end_partner(uuid) from public, anon;
grant execute on function public.end_partner(uuid) to authenticated;

-- Whoever books a survey needs to know which surveyors are the city's partners. Ids only (BR-F5).
create or replace function public.partner_surveyor_ids(p_city uuid)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select case when (select public.is_staff())
    then coalesce((select array_agg(k.partner_user_id) from public.contractors k
      join public.contractor_cities c on c.contractor_id = k.id and c.city_id = p_city
      where k.is_active and k.partner_user_id is not null), '{}')
    else '{}' end;
$$;
revoke execute on function public.partner_surveyor_ids(uuid) from public, anon;
grant execute on function public.partner_surveyor_ids(uuid) to authenticated;

-- What each partner has done since they were authorised, and what REDUX owes them
create or replace function public.partner_overview()
returns table (contractor_id uuid, surveys_done int, visits_done int, fittings_done numeric, earned numeric, due numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce((select public.current_role_is('super_admin')), false) then
    raise exception 'Only the Super Admin sees partners' using errcode = '42501';
  end if;
  return query
  select k.id,
    (select count(*) from public.surveys s where s.surveyor_id = k.partner_user_id and s.status = 'submitted'
       and (s.submitted_at at time zone 'Asia/Kolkata')::date >= k.partner_since)::int,
    v.n, v.f, v.earned, v.due
  from public.contractors k
  cross join lateral (
    select count(*)::int as n, coalesce(sum((
        select sum(l.qty) from public.contractor_assignment_units au
        join public.job_units u on u.id = au.job_unit_id join public.property_units pu on pu.id = u.property_unit_id
        join public.jobs j on j.id = a.job_id
        join public.quotation_lines l on l.quotation_id = j.quotation_id and l.kind = 'installation' and l.unit_label = pu.label
        where au.assignment_id = a.id)), 0) as f,
      coalesce(sum(po.agreed), 0) as earned, coalesce(sum(po.agreed) filter (where po.paid_on is null), 0) as due
    from public.contractor_assignments a join public.contractor_payouts po on po.assignment_id = a.id
    where a.contractor_id = k.id and a.status = 'done' and (a.done_at at time zone 'Asia/Kolkata')::date >= k.partner_since) v
  where k.partner_since is not null;
end $$;
revoke execute on function public.partner_overview() from public, anon;
grant execute on function public.partner_overview() to authenticated;
