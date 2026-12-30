-- CR-002 phase 5 (D38) — REDUX may buy the old fittings a customer is replacing (BR-BB1).
--
--   * a purchase from the customer, never a discount: nothing here reads or writes a quotation or
--     invoice amount
--   * the offer is the Super Admin's; the customer answers the amount they were shown
--   * no tax is worked out: its treatment waits for the CA (CR-002-ca-questions.md)

create table public.buybacks (
  id             uuid primary key default gen_random_uuid(),
  job_id         uuid not null references public.jobs(id),
  status         text not null default 'offered' check (status in ('offered', 'accepted', 'declined', 'collected', 'settled', 'cancelled')),
  note           text,                                    -- shown to the customer
  answered_at    timestamptz,
  answered_by    uuid references auth.users(id),
  answer_source  text check (answer_source in ('portal', 'staff')),
  answer_note    text,
  collected_on   date,
  settled_on     date,
  settlement_reference text,
  cancel_reason  text,
  created_by     uuid references auth.users(id) default auth.uid(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint buyback_answer    check (status not in ('accepted', 'declined', 'collected', 'settled') or (answered_at is not null and answer_source is not null)),
  constraint buyback_collected check (status not in ('collected', 'settled') or collected_on is not null),
  constraint buyback_settled   check ((status = 'settled') = (settled_on is not null)),
  constraint buyback_cancelled check (status <> 'cancelled' or length(trim(coalesce(cancel_reason, ''))) > 0)
);
create index buybacks_job_idx on public.buybacks (job_id);
-- one live offer per job; a declined or cancelled one makes room for another
create unique index buybacks_one_live on public.buybacks (job_id) where status not in ('declined', 'cancelled');

create table public.buyback_items (
  buyback_id        uuid not null references public.buybacks(id),
  quotation_line_id uuid not null references public.quotation_lines(id),
  qty               numeric(10,2) not null check (qty > 0),
  unit_value        numeric(12,2) not null check (unit_value >= 0),
  collected_qty     numeric(10,2) check (collected_qty >= 0 and collected_qty <= qty),
  primary key (buyback_id, quotation_line_id)
);
create index buyback_items_line_idx on public.buyback_items (quotation_line_id);

create trigger trg_buybacks_updated before update on public.buybacks
  for each row execute function public.set_updated_at();
create trigger trg_audit_buybacks after insert or update on public.buybacks
  for each row execute function public.write_audit();
create trigger trg_audit_buyback_items after insert or update or delete on public.buyback_items
  for each row execute function public.write_audit();

alter table public.buybacks      enable row level security;
alter table public.buyback_items enable row level security;

-- The customer sees their own offers; executives follow them. A surveyor sees no value: what they have
-- to collect comes from buyback_to_collect(). Written by the functions only.
create policy buybacks_select on public.buybacks for select to authenticated
using (
  (select public.current_role_is('super_admin')) or (select public.current_role_is('cc_exec'))
  or exists (select 1 from public.jobs j where j.id = buybacks.job_id and j.customer_id = any ((select public.my_customer_ids())::uuid[]))
);
create policy buyback_items_select on public.buyback_items for select to authenticated
  using (exists (select 1 from public.buybacks b where b.id = buyback_items.buyback_id));

alter table public.stock_items drop constraint stock_items_category_check;
alter table public.stock_items add constraint stock_items_category_check
  check (category in ('cartridge', 'spare', 'finish', 'replacement', 'salvage'));

insert into public.notification_rules (code, trigger_event, template_code, channel, category, audience, is_active, quiet_hours) values
  ('TN27', 'buyback_answered', null, 'in_app', null, 'admin', true, false)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
create or replace function public.buyback_total(p_id uuid)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(round(coalesce(collected_qty, qty) * unit_value, 2)), 0) from public.buyback_items where buyback_id = p_id;
$$;
revoke execute on function public.buyback_total(uuid) from public, anon, authenticated;

-- p: {id?, job_id, note?, items: [{line_id, qty, unit_value}]}. With an id, an unanswered offer is changed.
create or replace function public.save_buyback(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id  uuid := nullif(p ->> 'id', '')::uuid;
  v_job uuid := nullif(p ->> 'job_id', '')::uuid;
  j     public.jobs%rowtype;
  v_status text;
  i     record;
  l     record;
begin
  if not public.is_system_caller() and not coalesce(public.current_role_is('super_admin'), false) then
    raise exception 'Only the Super Admin makes a buyback offer' using errcode = '42501';
  end if;
  if v_id is not null then
    select job_id, status into v_job, v_status from public.buybacks where id = v_id;
    if not found then raise exception 'Buyback not found' using errcode = 'P0002'; end if;
  end if;
  select * into j from public.jobs where id = v_job for update;
  if not found then raise exception 'Job not found' using errcode = 'P0002'; end if;
  if j.status = 'cancelled' or j.quotation_id is null then raise exception 'This job has no fittings to buy back (BR-BB1)' using errcode = '22023'; end if;
  if v_id is not null then
    select status into v_status from public.buybacks where id = v_id for update;
    if v_status <> 'offered' then raise exception 'The customer has already answered this offer. Cancel it and make a new one (BR-BB1)' using errcode = '22023'; end if;
  elsif exists (select 1 from public.buybacks where job_id = v_job and status not in ('declined', 'cancelled')) then
    raise exception 'This job already has a buyback offer (BR-BB1)' using errcode = '23505';
  end if;
  if coalesce(jsonb_array_length(p -> 'items'), 0) = 0 then raise exception 'Choose at least one fitting (BR-BB1)' using errcode = '23514'; end if;

  if v_id is null then
    insert into public.buybacks (job_id, note) values (v_job, nullif(trim(p ->> 'note'), '')) returning id into v_id;
  else
    update public.buybacks set note = nullif(trim(p ->> 'note'), '') where id = v_id;
    delete from public.buyback_items where buyback_id = v_id;
  end if;
  for i in select * from jsonb_to_recordset(p -> 'items') as x(line_id uuid, qty numeric, unit_value numeric) loop
    select ql.qty, w.code into l from public.quotation_lines ql left join public.work_types w on w.id = ql.work_type_id
    where ql.id = i.line_id and ql.quotation_id = j.quotation_id and ql.kind = 'work';
    if not found then raise exception 'A fitting does not belong to this job (BR-BB1)' using errcode = '23514'; end if;
    if l.code is distinct from 'replace_eurobrass' then
      raise exception 'Only fittings being replaced can be bought back; restored ones go back to the customer (BR-BB1)' using errcode = '23514';
    end if;
    if i.qty is null or i.qty <= 0 or i.qty > l.qty then raise exception 'The quantity is more than the job replaces (BR-BB1)' using errcode = '23514'; end if;
    if i.unit_value is null or i.unit_value < 0 then raise exception 'Enter the value of each fitting (BR-BB1)' using errcode = '23514'; end if;
    insert into public.buyback_items (buyback_id, quotation_line_id, qty, unit_value) values (v_id, i.line_id, i.qty, i.unit_value);
  end loop;
  return v_id;
end $$;
revoke execute on function public.save_buyback(jsonb) from public, anon;
grant execute on function public.save_buyback(jsonb) to authenticated;

-- The customer in the portal, or the Super Admin with an answer given by phone. p_expected_total is the
-- amount on the screen: an offer changed meanwhile is not accepted by accident.
create or replace function public.answer_buyback(p_id uuid, p_accept boolean, p_expected_total numeric, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.buybacks%rowtype; j public.jobs%rowtype; v_admin boolean; v_owner boolean;
begin
  select * into b from public.buybacks where id = p_id for update;
  if found then select * into j from public.jobs where id = b.job_id; end if;
  v_admin := coalesce(public.current_role_is('super_admin'), false);
  v_owner := coalesce(j.customer_id = any (public.my_customer_ids()), false);
  if b.id is null or not (v_admin or v_owner) then raise exception 'Buyback not found' using errcode = 'P0002'; end if;
  if b.status <> 'offered' then raise exception 'This offer is already % (BR-BB1)', b.status using errcode = '22023'; end if;
  if p_accept is null then raise exception 'Choose yes or no (BR-BB1)' using errcode = '23514'; end if;
  if p_accept and p_expected_total is distinct from public.buyback_total(p_id) then
    raise exception 'The offer has changed. Read it again before accepting (BR-BB1)' using errcode = '40001';
  end if;
  if v_admin and length(trim(coalesce(p_note, ''))) = 0 then
    raise exception 'Say who answered and how (BR-BB1)' using errcode = '23514';
  end if;
  update public.buybacks set status = case when p_accept then 'accepted' else 'declined' end, answered_at = now(),
    answered_by = (select auth.uid()), answer_source = case when v_admin then 'staff' else 'portal' end, answer_note = nullif(trim(p_note), '')
  where id = p_id;
  if not v_admin then
    perform public.notify_team('TN27', 'Buyback offer ' || case when p_accept then 'accepted' else 'declined' end,
      j.job_no || case when p_accept then '. Collect the old fittings.' else '. The customer keeps the old fittings.' end, 'jobs', j.id, 'TN27:' || p_id);
  end if;
end $$;
revoke execute on function public.answer_buyback(uuid, boolean, numeric, text) from public, anon;
grant execute on function public.answer_buyback(uuid, boolean, numeric, text) to authenticated;

-- p_items: [{line_id, qty}] — what was really handed over; a fitting left out counts as none.
-- p_stock_item: a salvage item that receives them, as an ordinary movement naming the job.
create or replace function public.collect_buyback(p_id uuid, p_items jsonb, p_on date, p_stock_item uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.buybacks%rowtype; v_bad text; v_qty numeric;
begin
  if not public.is_system_caller() and not coalesce(public.current_role_is('super_admin'), false) then
    raise exception 'Only the Super Admin records a collection' using errcode = '42501';
  end if;
  select * into b from public.buybacks where id = p_id for update;
  if not found then raise exception 'Buyback not found' using errcode = 'P0002'; end if;
  if b.status <> 'accepted' then raise exception 'Fittings are collected once, after the customer accepts (BR-BB1)' using errcode = '22023'; end if;
  if p_on is null or p_on > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Choose the day they were collected (BR-BB1)' using errcode = '23514'; end if;
  if exists (select 1 from jsonb_to_recordset(p_items) as x(line_id uuid, qty numeric)
             where not exists (select 1 from public.buyback_items i where i.buyback_id = p_id and i.quotation_line_id = x.line_id and x.qty between 0 and i.qty)) then
    raise exception 'More was collected than agreed (BR-BB1)' using errcode = '23514';
  end if;
  update public.buyback_items i
  set collected_qty = coalesce((select sum(x.qty) from jsonb_to_recordset(p_items) as x(line_id uuid, qty numeric) where x.line_id = i.quotation_line_id), 0)
  where i.buyback_id = p_id;
  select sum(collected_qty) into v_qty from public.buyback_items where buyback_id = p_id;
  if coalesce(v_qty, 0) = 0 then raise exception 'Nothing was collected. Cancel the buyback instead (BR-BB1)' using errcode = '23514'; end if;
  select string_agg(distinct l.unit_label, ', ') into v_bad
  from public.buyback_items i join public.quotation_lines l on l.id = i.quotation_line_id
  join public.job_units u on u.job_id = b.job_id join public.property_units pu on pu.id = u.property_unit_id and pu.label = l.unit_label
  where i.buyback_id = p_id and i.collected_qty > 0 and u.current_stage < 'removal_pickup';
  if v_bad is not null then raise exception 'The fittings are not removed yet in: % (BR-BB1)', v_bad using errcode = '23514'; end if;
  update public.buybacks set status = 'collected', collected_on = p_on where id = p_id;
  if p_stock_item is not null then
    if not exists (select 1 from public.stock_items where id = p_stock_item and category = 'salvage') then
      raise exception 'Choose a salvage stock item (BR-BB1)' using errcode = '23514';
    end if;
    perform public.record_stock_movement(jsonb_build_object('item_id', p_stock_item, 'type', 'in', 'quantity', v_qty, 'job_id', b.job_id, 'reason', 'Buyback'));
  end if;
end $$;
revoke execute on function public.collect_buyback(uuid, jsonb, date, uuid) from public, anon;
grant execute on function public.collect_buyback(uuid, jsonb, date, uuid) to authenticated;

create or replace function public.settle_buyback(p_id uuid, p_on date, p_reference text)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.buybacks%rowtype;
begin
  if not public.is_system_caller() and not coalesce(public.current_role_is('super_admin'), false) then
    raise exception 'Only the Super Admin records a buyback payment' using errcode = '42501';
  end if;
  select * into b from public.buybacks where id = p_id for update;
  if not found then raise exception 'Buyback not found' using errcode = 'P0002'; end if;
  if b.status <> 'collected' then raise exception 'Pay after the fittings are collected (BR-BB1)' using errcode = '22023'; end if;
  if p_on is null or p_on > (now() at time zone 'Asia/Kolkata')::date or p_on < b.collected_on then
    raise exception 'Choose a payment date from the collection up to today (BR-BB1)' using errcode = '23514';
  end if;
  if length(trim(coalesce(p_reference, ''))) = 0 then raise exception 'Enter the payment reference (BR-BB1)' using errcode = '23514'; end if;
  update public.buybacks set status = 'settled', settled_on = p_on, settlement_reference = trim(p_reference) where id = p_id;
end $$;
revoke execute on function public.settle_buyback(uuid, date, text) from public, anon;
grant execute on function public.settle_buyback(uuid, date, text) to authenticated;

create or replace function public.cancel_buyback(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_status text;
begin
  if not public.is_system_caller() and not coalesce(public.current_role_is('super_admin'), false) then
    raise exception 'Only the Super Admin cancels a buyback' using errcode = '42501';
  end if;
  select status into v_status from public.buybacks where id = p_id for update;
  if not found then raise exception 'Buyback not found' using errcode = 'P0002'; end if;
  if v_status not in ('offered', 'accepted') then raise exception 'This buyback is already % (BR-BB1)', v_status using errcode = '22023'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'Cancelling needs a reason (BR-BB1)' using errcode = '23514'; end if;
  update public.buybacks set status = 'cancelled', cancel_reason = trim(p_reason) where id = p_id;
end $$;
revoke execute on function public.cancel_buyback(uuid, text) from public, anon;
grant execute on function public.cancel_buyback(uuid, text) to authenticated;

-- For whoever runs the job on site: what to bring back, and no amounts
create or replace function public.buyback_to_collect(p_job uuid)
returns table (unit_label text, description text, qty numeric)
language sql stable security definer set search_path = '' as $$
  select l.unit_label, l.description, i.qty
  from public.buybacks b join public.buyback_items i on i.buyback_id = b.id join public.quotation_lines l on l.id = i.quotation_line_id
  where b.job_id = p_job and b.status = 'accepted' and public.can_run_job(p_job)
  order by l.unit_label, l.sort_order;
$$;
revoke execute on function public.buyback_to_collect(uuid) from public, anon;
grant execute on function public.buyback_to_collect(uuid) to authenticated;
