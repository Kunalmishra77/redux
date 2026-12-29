-- CR-002 phase 3 (D36, second half) — who dismantles and installs on a Full service job, when, and what
-- REDUX owes them (BR-F4, BR-F5).
--
--   * a visit covers one or more rooms of one job; a room has one live visit of each kind
--   * payouts are a table of their own, so BR-F5 is a row policy
--   * BR-F4 is a trigger on job_units: move_unit_stage() and record_handover() are unchanged, and Basic
--     and demo jobs never meet it
--   * the downtime clock of a Full service room starts when dismantling is done

create table public.contractor_assignments (
  id            uuid primary key default gen_random_uuid(),
  job_id        uuid not null references public.jobs(id),
  contractor_id uuid not null references public.contractors(id),
  kind          text not null check (kind in ('dismantle', 'install')),
  planned_date  date not null,
  status        text not null default 'assigned' check (status in ('assigned', 'done', 'cancelled')),
  note          text,
  done_at       timestamptz,
  done_by       uuid references auth.users(id),
  cancel_reason text,
  created_by    uuid references auth.users(id) default auth.uid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint assignment_done_at check ((status = 'done') = (done_at is not null)),
  constraint assignment_cancel_reason check (status <> 'cancelled' or length(trim(coalesce(cancel_reason, ''))) > 0)
);
create index contractor_assignments_job_idx        on public.contractor_assignments (job_id);
create index contractor_assignments_contractor_idx on public.contractor_assignments (contractor_id);
create index contractor_assignments_open_idx       on public.contractor_assignments (planned_date) where status = 'assigned';

create table public.contractor_assignment_units (
  assignment_id uuid not null references public.contractor_assignments(id),
  job_unit_id   uuid not null references public.job_units(id),
  primary key (assignment_id, job_unit_id)
);
create index contractor_assignment_units_unit_idx on public.contractor_assignment_units (job_unit_id);

create table public.contractor_payouts (
  assignment_id uuid primary key references public.contractor_assignments(id),
  agreed        numeric(12,2) not null check (agreed >= 0),
  paid_on       date,
  reference     text,
  updated_at    timestamptz not null default now(),
  constraint payout_reference_needs_payment check (reference is null or paid_on is not null)
);
create index contractor_payouts_due_idx on public.contractor_payouts (assignment_id) where paid_on is null;

create trigger trg_contractor_assignments_updated before update on public.contractor_assignments
  for each row execute function public.set_updated_at();
create trigger trg_contractor_payouts_updated before update on public.contractor_payouts
  for each row execute function public.set_updated_at();
create trigger trg_audit_contractor_assignments after insert or update on public.contractor_assignments
  for each row execute function public.write_audit();
create trigger trg_audit_contractor_payouts after insert or update on public.contractor_payouts
  for each row execute function public.write_audit();

alter table public.contractor_assignments      enable row level security;
alter table public.contractor_assignment_units enable row level security;
alter table public.contractor_payouts          enable row level security;

-- Staff who can see the job see its visits; the job's own policy decides which. Written by the functions.
create policy contractor_assignments_staff on public.contractor_assignments for select to authenticated
  using ((select public.is_staff()) and exists (select 1 from public.jobs j where j.id = contractor_assignments.job_id));
create policy contractor_assignment_units_staff on public.contractor_assignment_units for select to authenticated
  using (exists (select 1 from public.contractor_assignments a where a.id = contractor_assignment_units.assignment_id));
create policy contractor_payouts_admin on public.contractor_payouts for select to authenticated
  using ((select public.current_role_is('super_admin')));

-- ---------------------------------------------------------------------------
-- BR-F4
-- ---------------------------------------------------------------------------
create or replace function public.is_full_service_job(p_job uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.jobs j join public.quotations q on q.id = j.quotation_id
                 where j.id = p_job and q.service_package = 'full');
$$;
revoke execute on function public.is_full_service_job(uuid) from public, anon, authenticated;

-- Is this work done for the room as it stands? An installation counts only since the fittings last came
-- back: a room sent back for rework needs installing again.
create or replace function public.unit_visit_done(p_unit uuid, p_kind text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.contractor_assignment_units au join public.contractor_assignments a on a.id = au.assignment_id
    where au.job_unit_id = p_unit and a.kind = p_kind and a.status = 'done'
      and (p_kind = 'dismantle' or a.done_at >= coalesce(
        (select max(e.occurred_at) from public.job_stage_events e where e.job_unit_id = p_unit and e.to_stage = 'refit_test'), '-infinity')));
$$;
revoke execute on function public.unit_visit_done(uuid, text) from public, anon, authenticated;

create or replace function public.guard_full_service_unit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_full_service_job(new.job_id) then return new; end if;
  if new.current_stage = 'removal_pickup' and old.current_stage < 'removal_pickup' and not public.unit_visit_done(new.id, 'dismantle') then
    raise exception 'Record the contractor''s dismantling as done before this room is collected (BR-F4)' using errcode = '23514';
  end if;
  if new.current_stage = 'handover' and old.current_stage < 'handover' and not public.unit_visit_done(new.id, 'install') then
    raise exception 'Record the contractor''s installation as done before this room is handed over (BR-F4)' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger trg_job_units_full_service before update of current_stage on public.job_units
  for each row when (new.current_stage is distinct from old.current_stage) execute function public.guard_full_service_unit();

-- ---------------------------------------------------------------------------
-- Planning and recording visits
-- ---------------------------------------------------------------------------
-- p: {id?, job_id, kind, contractor_id, planned_date, unit_ids: [], agreed_payout, note?}. With an id the
-- visit is rescheduled or its rooms change; another contractor or kind is a new visit.
create or replace function public.save_assignment(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  a        public.contractor_assignments%rowtype;
  j        public.jobs%rowtype;
  v_id     uuid := nullif(p ->> 'id', '')::uuid;
  v_units  uuid[] := array(select distinct x::uuid from jsonb_array_elements_text(coalesce(p -> 'unit_ids', '[]')) x);
  v_date   date := nullif(p ->> 'planned_date', '')::date;
  v_payout numeric := nullif(p ->> 'agreed_payout', '')::numeric;
  v_kind   text := p ->> 'kind';
  v_who    uuid := nullif(p ->> 'contractor_id', '')::uuid;
  v_job    uuid := nullif(p ->> 'job_id', '')::uuid;
  v_bad    text;
begin
  if not public.is_system_caller() and not public.current_role_is('super_admin') then
    raise exception 'Only the Super Admin plans contractor visits' using errcode = '42501';
  end if;
  if v_id is not null then
    select * into a from public.contractor_assignments where id = v_id;
    if not found then raise exception 'Visit not found' using errcode = 'P0002'; end if;
    v_job := a.job_id;
  end if;
  select * into j from public.jobs where id = v_job for update;      -- one planner at a time per job
  if not found then raise exception 'Job not found' using errcode = 'P0002'; end if;
  if v_id is not null then
    select * into a from public.contractor_assignments where id = v_id for update;
    if a.status <> 'assigned' then raise exception 'This visit is already % (BR-F4)', a.status using errcode = '22023'; end if;
    v_kind := a.kind; v_who := a.contractor_id;
  end if;

  if not public.is_full_service_job(v_job) then
    raise exception 'Only a Full service job has contractor visits (BR-F4)' using errcode = '22023';
  end if;
  if j.status in ('completed', 'cancelled') then raise exception 'This job is already % (BR-F4)', j.status using errcode = '22023'; end if;
  if coalesce(v_kind, '') not in ('dismantle', 'install') then raise exception 'A visit is to dismantle or to install (BR-F4)' using errcode = '22023'; end if;
  if v_date is null then raise exception 'Choose the planned date (BR-F4)' using errcode = '23514'; end if;
  if v_payout is null or v_payout < 0 then raise exception 'Enter the agreed payout (BR-F5)' using errcode = '23514'; end if;
  if cardinality(v_units) = 0 then raise exception 'Choose at least one room (BR-F4)' using errcode = '23514'; end if;
  if v_id is null and not exists (
    select 1 from public.contractors k join public.contractor_cities cc on cc.contractor_id = k.id
    join public.properties pr on pr.id = j.property_id and pr.city_id = cc.city_id
    where k.id = v_who and k.is_active) then
    raise exception 'Choose an active contractor who covers this property''s city (BR-F2)' using errcode = '23514';
  end if;

  if exists (select 1 from unnest(v_units) x where not exists (select 1 from public.job_units u where u.id = x and u.job_id = v_job)) then
    raise exception 'A room does not belong to this job (BR-F4)' using errcode = '23514';
  end if;
  select string_agg(pu.label, ', ' order by pu.label) into v_bad
  from public.job_units u join public.property_units pu on pu.id = u.property_unit_id
  where u.id = any (v_units)
    and ((v_kind = 'dismantle' and u.current_stage <> 'dates_confirmed') or u.current_stage >= 'handover');
  if v_bad is not null then raise exception 'Too late to plan this for: % (BR-F4)', v_bad using errcode = '23514'; end if;
  select string_agg(distinct pu.label, ', ') into v_bad
  from public.job_units u join public.property_units pu on pu.id = u.property_unit_id
  where u.id = any (v_units) and ((public.unit_visit_done(u.id, v_kind) and (v_kind = 'dismantle' or u.current_stage = 'refit_test')) or exists (
    select 1 from public.contractor_assignment_units au join public.contractor_assignments o on o.id = au.assignment_id
    where au.job_unit_id = u.id and o.kind = v_kind and o.status = 'assigned' and o.id is distinct from v_id));
  if v_bad is not null then raise exception 'Already planned or done for: % (BR-F4)', v_bad using errcode = '23505'; end if;

  if v_id is null then
    insert into public.contractor_assignments (job_id, contractor_id, kind, planned_date, note)
    values (v_job, v_who, v_kind, v_date, nullif(trim(p ->> 'note'), '')) returning id into v_id;
    insert into public.contractor_payouts (assignment_id, agreed) values (v_id, v_payout);
  else
    update public.contractor_assignments set planned_date = v_date, note = nullif(trim(p ->> 'note'), '') where id = v_id;
    update public.contractor_payouts set agreed = v_payout where assignment_id = v_id;
    delete from public.contractor_assignment_units where assignment_id = v_id and job_unit_id <> all (v_units);
  end if;
  insert into public.contractor_assignment_units (assignment_id, job_unit_id) select v_id, x from unnest(v_units) x
  on conflict do nothing;
  return v_id;
end $$;
revoke execute on function public.save_assignment(jsonb) from public, anon;
grant execute on function public.save_assignment(jsonb) to authenticated;

-- The work happened at p_at, which may be earlier than now. Whoever runs the job records it.
create or replace function public.complete_assignment(p_id uuid, p_at timestamptz default now())
returns void language plpgsql security definer set search_path = '' as $$
declare a public.contractor_assignments%rowtype; v_bad text; v_at timestamptz := coalesce(p_at, now());
begin
  select * into a from public.contractor_assignments where id = p_id for update;
  if not found or not (public.is_system_caller() or public.can_run_job(a.job_id)) then
    raise exception 'Visit not found' using errcode = 'P0002';
  end if;
  if a.status <> 'assigned' then raise exception 'This visit is already % (BR-F4)', a.status using errcode = '22023'; end if;
  if v_at > now() + interval '1 minute' then raise exception 'The work cannot be done in the future (BR-F4)' using errcode = '23514'; end if;

  perform 1 from public.job_units u join public.contractor_assignment_units au on au.job_unit_id = u.id
  where au.assignment_id = p_id order by u.id for update of u;
  select string_agg(pu.label, ', ' order by pu.label) into v_bad
  from public.contractor_assignment_units au join public.job_units u on u.id = au.job_unit_id
  join public.property_units pu on pu.id = u.property_unit_id
  where au.assignment_id = p_id and u.status = 'blocked';
  if v_bad is not null then raise exception 'Blocked: %. Unblock first, or take the room off this visit (BR-J2)', v_bad using errcode = '22023'; end if;

  if a.kind = 'dismantle' then
    if v_at < (select created_at from public.jobs where id = a.job_id) then
      raise exception 'That is before the job was approved (BR-F4)' using errcode = '23514';
    end if;
    -- §4.5: the room is out of use from now, not from collection
    update public.job_units u set downtime_from = coalesce(u.downtime_from, v_at)
    from public.contractor_assignment_units au where au.assignment_id = p_id and u.id = au.job_unit_id;
  else
    select string_agg(pu.label, ', ' order by pu.label) into v_bad
    from public.contractor_assignment_units au join public.job_units u on u.id = au.job_unit_id
    join public.property_units pu on pu.id = u.property_unit_id
    where au.assignment_id = p_id and u.current_stage <> 'refit_test';
    if v_bad is not null then raise exception 'The fittings are not back yet for: % (BR-F4)', v_bad using errcode = '23514'; end if;
    if exists (select 1 from public.contractor_assignment_units au join public.job_stage_events e on e.job_unit_id = au.job_unit_id
               where au.assignment_id = p_id and e.to_stage = 'refit_test' and e.occurred_at > v_at) then
      raise exception 'That is before the fittings were returned (BR-F4)' using errcode = '23514';
    end if;
  end if;
  update public.contractor_assignments set status = 'done', done_at = v_at, done_by = (select auth.uid()) where id = p_id;
end $$;
revoke execute on function public.complete_assignment(uuid, timestamptz) from public, anon;
grant execute on function public.complete_assignment(uuid, timestamptz) to authenticated;

-- A contractor who cannot come, or a visit marked done by mistake. Not once it was paid, or the job
-- has moved on from it.
create or replace function public.cancel_assignment(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.contractor_assignments%rowtype;
begin
  if not public.is_system_caller() and not public.current_role_is('super_admin') then
    raise exception 'Only the Super Admin cancels contractor visits' using errcode = '42501';
  end if;
  select * into a from public.contractor_assignments where id = p_id for update;
  if not found then raise exception 'Visit not found' using errcode = 'P0002'; end if;
  if a.status = 'cancelled' then raise exception 'This visit is already cancelled (BR-F4)' using errcode = '22023'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'Cancelling a visit needs a reason (BR-F4)' using errcode = '23514'; end if;
  if a.status = 'done' then
    if exists (select 1 from public.contractor_payouts where assignment_id = p_id and paid_on is not null) then
      raise exception 'The contractor was already paid for this visit (BR-F5)' using errcode = '22023';
    end if;
    perform 1 from public.job_units u join public.contractor_assignment_units au on au.job_unit_id = u.id
    where au.assignment_id = p_id order by u.id for update of u;
    if exists (select 1 from public.contractor_assignment_units au join public.job_units u on u.id = au.job_unit_id
               where au.assignment_id = p_id
                 and u.current_stage <> (case a.kind when 'dismantle' then 'dates_confirmed' else 'refit_test' end)::public.job_stage) then
      raise exception 'The job has already moved on from this visit (BR-F4)' using errcode = '22023';
    end if;
    if a.kind = 'dismantle' then
      update public.job_units u set downtime_from = null
      from public.contractor_assignment_units au where au.assignment_id = p_id and u.id = au.job_unit_id;
    end if;
  end if;
  update public.contractor_assignments set status = 'cancelled', cancel_reason = trim(p_reason), done_at = null, done_by = null where id = p_id;
end $$;
revoke execute on function public.cancel_assignment(uuid, text) from public, anon;
grant execute on function public.cancel_assignment(uuid, text) to authenticated;

-- BR-F5: what was agreed, and when it was paid. A cancelled visit owes nothing.
create or replace function public.save_payout(p_id uuid, p_agreed numeric, p_paid_on date default null, p_reference text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_status text;
begin
  if not public.is_system_caller() and not public.current_role_is('super_admin') then
    raise exception 'Only the Super Admin sees payouts' using errcode = '42501';
  end if;
  select status into v_status from public.contractor_assignments where id = p_id for update;
  if not found then raise exception 'Visit not found' using errcode = 'P0002'; end if;
  if v_status = 'cancelled' then raise exception 'A cancelled visit is not paid (BR-F5)' using errcode = '22023'; end if;
  if p_agreed is null or p_agreed < 0 then raise exception 'Enter the agreed payout (BR-F5)' using errcode = '23514'; end if;
  if p_paid_on is not null and v_status <> 'done' then raise exception 'Record the visit as done before paying for it (BR-F5)' using errcode = '22023'; end if;
  if p_paid_on > (now() at time zone 'Asia/Kolkata')::date then raise exception 'The payment date is in the future (BR-F5)' using errcode = '23514'; end if;
  update public.contractor_payouts
  set agreed = p_agreed, paid_on = p_paid_on, reference = case when p_paid_on is not null then nullif(trim(p_reference), '') end
  where assignment_id = p_id;
end $$;
revoke execute on function public.save_payout(uuid, numeric, date, text) from public, anon;
grant execute on function public.save_payout(uuid, numeric, date, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Reading
-- ---------------------------------------------------------------------------
-- Who comes and when, for staff on the job. The contractor's record itself is the Super Admin's (BR-F5),
-- so only name and phone leave it, and never an amount.
create or replace function public.job_contractor_visits(p_job uuid)
returns table (id uuid, kind text, contractor text, phone text, planned_date date, status text, note text,
               cancel_reason text, done_at timestamptz, unit_ids uuid[])
language sql stable security definer set search_path = '' as $$
  select a.id, a.kind, k.name, k.phone, a.planned_date, a.status, a.note, a.cancel_reason, a.done_at,
         array(select au.job_unit_id from public.contractor_assignment_units au where au.assignment_id = a.id)
  from public.contractor_assignments a join public.contractors k on k.id = a.contractor_id
  where a.job_id = p_job
    and (coalesce((select public.current_role_is('super_admin')) or (select public.current_role_is('cc_exec')), false)
         or (coalesce((select public.current_role_is('surveyor')), false) and public.can_run_job(p_job)))
  order by a.planned_date, a.created_at;
$$;
revoke execute on function public.job_contractor_visits(uuid) from public, anon;
grant execute on function public.job_contractor_visits(uuid) to authenticated;

-- Room by room: what still has to be planned, and the contractor work its next step is waiting for
create or replace function public.job_visit_needs(p_job uuid)
returns table (job_unit_id uuid, plan_dismantle boolean, plan_install boolean, waiting_for text)
language sql stable security definer set search_path = '' as $$
  select u.id,
    u.current_stage = 'dates_confirmed' and not public.unit_visit_done(u.id, 'dismantle') and not o.dismantle,
    u.current_stage < 'handover' and not (u.current_stage = 'refit_test' and public.unit_visit_done(u.id, 'install')) and not o.install,
    case when u.current_stage = 'dates_confirmed' and not public.unit_visit_done(u.id, 'dismantle') then 'dismantle'
         when u.current_stage = 'refit_test' and not public.unit_visit_done(u.id, 'install') then 'install' end
  from public.job_units u
  cross join lateral (
    select coalesce(bool_or(a.kind = 'dismantle'), false) as dismantle, coalesce(bool_or(a.kind = 'install'), false) as install
    from public.contractor_assignment_units au join public.contractor_assignments a on a.id = au.assignment_id and a.status = 'assigned'
    where au.job_unit_id = u.id) o
  where u.job_id = p_job and public.is_full_service_job(p_job)
    and (coalesce((select public.current_role_is('super_admin')) or (select public.current_role_is('cc_exec')), false)
         or (coalesce((select public.current_role_is('surveyor')), false) and public.can_run_job(p_job)));
$$;
revoke execute on function public.job_visit_needs(uuid) from public, anon;
grant execute on function public.job_visit_needs(uuid) to authenticated;

-- §4.4: installation charged, after discount and before GST, less what the contractors were promised
create or replace function public.job_installation_margin(p_job uuid)
returns table (charged numeric, agreed numeric, paid numeric, margin numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce((select public.current_role_is('super_admin')), false) then
    raise exception 'Only the Super Admin sees payouts' using errcode = '42501';
  end if;
  return query
  select c.v, o.agreed, o.paid, c.v - o.agreed
  from (select coalesce(sum(round(l.line_total * (1 - q.discount_pct / 100), 2)), 0) as v
        from public.jobs j join public.quotations q on q.id = j.quotation_id
        join public.quotation_lines l on l.quotation_id = q.id and l.kind = 'installation' where j.id = p_job) c,
       (select coalesce(sum(po.agreed), 0) as agreed, coalesce(sum(po.agreed) filter (where po.paid_on is not null), 0) as paid
        from public.contractor_assignments a join public.contractor_payouts po on po.assignment_id = a.id
        where a.job_id = p_job and a.status <> 'cancelled') o;
end $$;
revoke execute on function public.job_installation_margin(uuid) from public, anon;
grant execute on function public.job_installation_margin(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- TN26: a visit still open after its planned date. A no-show before dismantling causes no downtime, so
-- TN10 cannot see it. Runs with the hourly delay sweep.
-- ---------------------------------------------------------------------------
insert into public.notification_rules (code, trigger_event, template_code, channel, category, audience, is_active, quiet_hours) values
  ('TN26', 'contractor_visit_overdue', null, 'in_app', null, 'admin', true, false)
on conflict (code) do nothing;

create or replace function public.sweep_job_delays()
returns int language plpgsql security definer set search_path = '' as $$
declare d record; v_n int := 0;
begin
  for d in select job_unit_id, job_id, effective_downtime_hours, planned_downtime_hours from public.v_delayed_units loop
    v_n := v_n + public.notify_team('TN10', 'Room running late',
      d.effective_downtime_hours || ' h out of service against ' || d.planned_downtime_hours || ' h planned',
      'job_units', d.job_unit_id, 'TN10:' || d.job_unit_id || ':' || (now() at time zone 'Asia/Kolkata')::date);
  end loop;
  for d in select a.id, a.job_id, a.kind, a.planned_date, k.name, j.job_no
           from public.contractor_assignments a join public.contractors k on k.id = a.contractor_id
           join public.jobs j on j.id = a.job_id and j.status not in ('completed', 'cancelled')
           where a.status = 'assigned' and a.planned_date < (now() at time zone 'Asia/Kolkata')::date loop
    v_n := v_n + public.notify_team('TN26', 'Contractor visit not recorded',
      d.job_no || ' — ' || case d.kind when 'install' then 'installation' else 'dismantling' end || ' by ' || d.name
        || ' was planned for ' || to_char(d.planned_date, 'DD Mon') || '. Record it as done, move the date or send somebody else.',
      'jobs', d.job_id, 'TN26:' || d.id || ':' || d.planned_date);
  end loop;
  return v_n;
end $$;

-- ---------------------------------------------------------------------------
-- What the customer reads (job_update {{4}}) depends on who dismantles
-- ---------------------------------------------------------------------------
create or replace function public.stage_words(p public.job_stage, p_package text) returns text
language sql immutable set search_path = '' as $$
  select case
    when p_package = 'full' and p = 'removal_pickup' then 'dismantled by our team and collected for the Eurobrass workshop'
    when p_package = 'full' and p = 'refit_test'     then 'restored, pressure-tested and back with you for our team to install'
    else public.stage_words(p) end;
$$;

create or replace function public.on_job_stage_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c record; v_units text;
begin
  if new.current_stage in ('dates_confirmed', 'handover', 'warranty_active') then return null; end if;
  select * into c from public.customer_contact(new.customer_id);
  select case when count(*) <= 5
              then public.unit_noun(new.customer_id) || case when count(*) > 1 then 's ' else ' ' end
                   || string_agg(pu.label, ', ' order by pu.label)
              else count(*) || ' ' || lower(public.unit_noun(new.customer_id)) || 's' end
  into v_units
  from public.job_units u join public.property_units pu on pu.id = u.property_unit_id
  where u.job_id = new.id;
  perform public.notify_customer('CN10', c.phone, null, new.customer_id, 'jobs', new.id,
    jsonb_build_object('name', split_part(c.name, ' ', 1), 'job_no', new.job_no, 'unit', coalesce(v_units, 'Your rooms'),
                       'stage', public.stage_words(new.current_stage, case when public.is_full_service_job(new.id) then 'full' else 'basic' end)),
    'CN10:' || new.id || ':' || new.current_stage);
  return null;
end $$;
