-- CR-002 phase 2 (D36, first half) — Basic and Full service quotations, the areas that offer Full
-- service, and the contractors behind it (BR-F1, F2, F3, F5).
--
--   * installation prices sit beside the rate card's other prices and freeze with them (BR-A3)
--   * Full service adds one kind = 'installation' line per fitting being worked on, so discounts,
--     GST, invoices and the PDF go through the existing calculation
--   * the other package's total is stored on the quote and fixed at issue: customers cannot read the
--     rate card, and a sent quote never changes (BR-Q2)
--   * every city starts switched off; assignments and job rules are phase 3

-- ---------------------------------------------------------------------------
-- Areas and contractors
-- ---------------------------------------------------------------------------
alter table public.cities add column full_service_enabled boolean not null default false;

create table public.contractors (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (length(trim(name)) >= 2),
  phone          text not null unique check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  trade          text not null default 'Plumber' check (length(trim(trade)) > 0),
  is_active      boolean not null default true,
  default_payout numeric(12,2) check (default_payout >= 0),      -- per fitting; Super Admin only (BR-F5)
  document_path  text,                                           -- ID / agreement, documents bucket
  notes          text,
  created_by     uuid references public.profiles(id) default auth.uid(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create table public.contractor_cities (
  contractor_id uuid not null references public.contractors(id) on delete cascade,
  city_id       uuid not null references public.cities(id),
  primary key (contractor_id, city_id)
);
create index contractor_cities_city_idx on public.contractor_cities (city_id);
create trigger trg_contractors_updated before update on public.contractors
  for each row execute function public.set_updated_at();
create trigger trg_audit_contractors after insert or update or delete on public.contractors
  for each row execute function public.write_audit();
create trigger trg_audit_contractor_cities after insert or delete on public.contractor_cities
  for each row execute function public.write_audit();

alter table public.contractors       enable row level security;
alter table public.contractor_cities enable row level security;
-- BR-F5: payouts are on the row, so the whole record is the Super Admin's
create policy contractors_admin on public.contractors for all to authenticated
  using ((select public.current_role_is('super_admin'))) with check ((select public.current_role_is('super_admin')));
create policy contractor_cities_admin on public.contractor_cities for all to authenticated
  using ((select public.current_role_is('super_admin'))) with check ((select public.current_role_is('super_admin')));

-- p: {id?, name, phone, trade, default_payout?, notes?, document_path?, city_ids: []}. The record and
-- its cities together. SECURITY INVOKER: RLS limits it to the Super Admin.
create or replace function public.save_contractor(p jsonb)
returns uuid language plpgsql set search_path = '' as $$
declare
  v_id     uuid := nullif(p ->> 'id', '')::uuid;
  v_cities uuid[] := array(select distinct x::uuid from jsonb_array_elements_text(coalesce(p -> 'city_ids', '[]')) x);
begin
  if cardinality(v_cities) = 0 then
    raise exception 'Choose at least one city this contractor covers' using errcode = '23514';
  end if;
  if v_id is null then
    insert into public.contractors (name, phone, trade, default_payout, notes, document_path)
    values (trim(p ->> 'name'), p ->> 'phone', coalesce(nullif(trim(p ->> 'trade'), ''), 'Plumber'),
            nullif(p ->> 'default_payout', '')::numeric, nullif(trim(p ->> 'notes'), ''), nullif(p ->> 'document_path', ''))
    returning id into v_id;
  else
    update public.contractors set
      name = trim(p ->> 'name'), phone = p ->> 'phone', trade = coalesce(nullif(trim(p ->> 'trade'), ''), 'Plumber'),
      default_payout = nullif(p ->> 'default_payout', '')::numeric, notes = nullif(trim(p ->> 'notes'), ''),
      document_path = coalesce(nullif(p ->> 'document_path', ''), document_path)
    where id = v_id;
    if not found then raise exception 'Contractor not found' using errcode = 'P0002'; end if;
    delete from public.contractor_cities where contractor_id = v_id and city_id <> all (v_cities);
  end if;
  insert into public.contractor_cities (contractor_id, city_id) select v_id, c from unnest(v_cities) c
  on conflict do nothing;
  return v_id;
end $$;
revoke execute on function public.save_contractor(jsonb) from public, anon;
grant execute on function public.save_contractor(jsonb) to authenticated;

create policy contractor_documents_insert on storage.objects for insert to authenticated
with check (bucket_id = 'documents' and (storage.foldername(name))[1] = 'contractors' and (select public.current_role_is('super_admin')));
create policy contractor_documents_select on storage.objects for select to authenticated
using (bucket_id = 'documents' and (storage.foldername(name))[1] = 'contractors' and (select public.current_role_is('super_admin')));

-- BR-F2: the city is open AND somebody can do the work there
create or replace function public.full_service_open(p_city uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cities c where c.id = p_city and c.full_service_enabled)
     and exists (select 1 from public.contractor_cities cc join public.contractors k on k.id = cc.contractor_id and k.is_active
                 where cc.city_id = p_city);
$$;
revoke execute on function public.full_service_open(uuid) from public, anon, authenticated;

-- Where Full service can be sold, for the surveyor app: city ids only, nothing about contractors
create or replace function public.full_service_city_ids()
returns uuid[] language sql stable security definer set search_path = '' as $$
  select case when (select public.is_staff())
    then coalesce((select array_agg(c.id order by c.name) from public.cities c where public.full_service_open(c.id)), '{}')
    else '{}' end;
$$;
revoke execute on function public.full_service_city_ids() from public, anon;
grant execute on function public.full_service_city_ids() to authenticated;

-- The area screen: won customers per city support the "open after the first few clients" decision
create or replace function public.area_service_overview()
returns table (city_id uuid, name text, full_service_enabled boolean, active_contractors int, won_customers int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce((select public.current_role_is('super_admin')), false) then
    raise exception 'Only the Super Admin manages service areas' using errcode = '42501';
  end if;
  return query
  select c.id, c.name, c.full_service_enabled,
    (select count(*) from public.contractor_cities cc join public.contractors k on k.id = cc.contractor_id and k.is_active
      where cc.city_id = c.id)::int,
    (select count(distinct q.customer_id) from public.quotations q join public.properties p on p.id = q.property_id
      where p.city_id = c.id and q.status = 'approved')::int
  from public.cities c where c.is_active order by c.name;
end $$;
revoke execute on function public.area_service_overview() from public, anon;
grant execute on function public.area_service_overview() to authenticated;

-- ---------------------------------------------------------------------------
-- Installation prices: part of the versioned rate card (BR-F3)
-- ---------------------------------------------------------------------------
create table public.installation_prices (
  id              uuid primary key default gen_random_uuid(),
  rate_card_id    uuid not null references public.rate_cards(id),
  fitting_type_id uuid not null references public.fitting_types(id),
  price           numeric(12,2) not null check (price >= 0),      -- dismantling + installation, per fitting
  gst_rate        numeric(5,2)  not null default 18.00 check (gst_rate between 0 and 28),
  hsn_sac         text,
  unique (rate_card_id, fitting_type_id)
);
create trigger trg_installation_prices_frozen before insert or update or delete on public.installation_prices
  for each row execute function public.guard_rate_card_frozen();
create trigger trg_audit_installation_prices after insert or update or delete on public.installation_prices
  for each row execute function public.write_audit();
alter table public.installation_prices enable row level security;
create policy installation_prices_admin on public.installation_prices for all to authenticated
  using ((select public.current_role_is('super_admin'))) with check ((select public.current_role_is('super_admin')));
create policy installation_prices_read_surveyor on public.installation_prices for select to authenticated
  using ((select public.current_role_is('surveyor'))
         and exists (select 1 from public.rate_cards rc where rc.id = installation_prices.rate_card_id and rc.is_active));

-- unchanged apart from copying the installation prices
create or replace function public.new_rate_card_version(
  p_effective_from date, p_from uuid default null, p_notes text default null)
returns uuid language plpgsql set search_path = '' as $$
declare
  v_from uuid := coalesce(p_from, (select id from public.rate_cards where is_active));
  v_new  uuid;
begin
  insert into public.rate_cards (version, effective_from, notes)
  values ((select coalesce(max(version), 0) + 1 from public.rate_cards), p_effective_from, p_notes)
  returning id into v_new;

  if v_from is not null then
    insert into public.rate_card_items (rate_card_id, fitting_type_id, work_type_id, finish_id, price, gst_rate, hsn_sac)
    select v_new, fitting_type_id, work_type_id, finish_id, price, gst_rate, hsn_sac
    from public.rate_card_items where rate_card_id = v_from;
    insert into public.market_prices (rate_card_id, fitting_type_id, finish_id, price)
    select v_new, fitting_type_id, finish_id, price
    from public.market_prices where rate_card_id = v_from;
    insert into public.installation_prices (rate_card_id, fitting_type_id, price, gst_rate, hsn_sac)
    select v_new, fitting_type_id, price, gst_rate, hsn_sac
    from public.installation_prices where rate_card_id = v_from;
  end if;
  return v_new;
end $$;

-- ---------------------------------------------------------------------------
-- Packages on quotations (BR-F1)
-- ---------------------------------------------------------------------------
alter table public.quotations
  add column service_package     text not null default 'basic' check (service_package in ('basic', 'full')),
  add column other_package_total numeric(12,2);      -- incl. GST; null when the other cannot be offered
alter table public.quotation_lines
  add column kind text not null default 'work' check (kind in ('work', 'installation'));

-- Why this quote cannot be Full service; null when it can. Internal: no caller check.
create or replace function public.full_service_gap(p_quote uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when p.city_id is null then 'no_city'
    when not c.full_service_enabled then 'city_closed'
    when not public.full_service_open(p.city_id) then 'no_contractor'
    when exists (select 1 from public.quotation_lines l join public.fittings f on f.id = l.fitting_id
                 where l.quotation_id = q.id and l.kind = 'work'
                   and not exists (select 1 from public.installation_prices ip
                                   where ip.rate_card_id = q.rate_card_id and ip.fitting_type_id = f.fitting_type_id)) then 'no_price'
  end
  from public.quotations q join public.properties p on p.id = q.property_id left join public.cities c on c.id = p.city_id
  where q.id = p_quote;
$$;
revoke execute on function public.full_service_gap(uuid) from public, anon, authenticated;

create or replace function public.quote_full_service_gap(p_quote uuid)
returns text language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce((select public.is_staff()), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;
  return public.full_service_gap(p_quote);
end $$;
revoke execute on function public.quote_full_service_gap(uuid) from public, anon;
grant execute on function public.quote_full_service_gap(uuid) to authenticated;

-- What the quote would total under the other package, with the same discount and GST rounding
create or replace function public.quote_other_total(p_quote uuid)
returns numeric language plpgsql stable security definer set search_path = '' as $$
declare q public.quotations%rowtype; v_intra boolean; v_work numeric; v_install numeric;
begin
  select * into q from public.quotations where id = p_quote;
  select coalesce(sum(taxable_value + cgst + sgst + igst), 0) into v_work
  from public.quotation_lines where quotation_id = p_quote and kind = 'work';
  if q.service_package = 'full' then return v_work; end if;
  if public.full_service_gap(p_quote) is not null then return null; end if;

  v_intra := q.place_of_supply_state_code is null or q.place_of_supply_state_code = q.supplier_state_code;
  select coalesce(sum(t.taxable + case when v_intra then 2 * round(t.taxable * t.gst_rate / 200, 2)
                                       else round(t.taxable * t.gst_rate / 100, 2) end), 0) into v_install
  from (select round(round(l.qty * ip.price, 2) * (1 - q.discount_pct / 100), 2) as taxable, ip.gst_rate
        from public.quotation_lines l
        join public.fittings f on f.id = l.fitting_id
        join public.installation_prices ip on ip.rate_card_id = q.rate_card_id and ip.fitting_type_id = f.fitting_type_id
        where l.quotation_id = p_quote and l.kind = 'work') t;
  return v_work + v_install;
end $$;
revoke execute on function public.quote_other_total(uuid) from public, anon, authenticated;

-- unchanged apart from the last statement
create or replace function public.recompute_quote(p_quote uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  q          public.quotations%rowtype;
  v_supplier text := (select value #>> '{}' from public.settings where key = 'supplier_state_code');
  v_pos      text;
  v_intra    boolean;
begin
  select * into q from public.quotations where id = p_quote for update;
  select coalesce(c.state_code, cu.billing_state_code) into v_pos
  from public.properties p
  join public.customers cu on cu.id = p.customer_id
  left join public.cities c on c.id = p.city_id
  where p.id = q.property_id;
  v_intra := v_pos is null or v_pos = v_supplier;     -- unknown state → treat as intra-state

  update public.quotation_lines l set
    line_total    = round(l.qty * l.unit_price, 2),
    taxable_value = round(round(l.qty * l.unit_price, 2) * (1 - q.discount_pct / 100), 2)
  where l.quotation_id = p_quote;

  update public.quotation_lines l set
    cgst = case when v_intra then round(l.taxable_value * l.gst_rate / 200, 2) else 0 end,
    sgst = case when v_intra then round(l.taxable_value * l.gst_rate / 200, 2) else 0 end,
    igst = case when v_intra then 0 else round(l.taxable_value * l.gst_rate / 100, 2) end
  where l.quotation_id = p_quote;

  update public.quotations qt set
    subtotal        = s.subtotal,
    discount_amount = s.subtotal - s.taxable,
    taxable_value   = s.taxable,
    cgst = s.cgst, sgst = s.sgst, igst = s.igst,
    total           = s.taxable + s.cgst + s.sgst + s.igst,
    market_total    = s.market,
    you_save        = greatest(s.market - (s.taxable + s.cgst + s.sgst + s.igst), 0),   -- BR-A4
    supplier_state_code = v_supplier,
    place_of_supply_state_code = v_pos,
    -- unfreeze: dates and terms are fixed again at issue
    issued_at = null, valid_until = null, terms_text = null, terms_version = null,
    warranty_mechanical_days = null, warranty_finish_days = null, pdf_path = null, pdf_sha256 = null
  from (
    select coalesce(sum(line_total), 0) subtotal, coalesce(sum(taxable_value), 0) taxable,
           coalesce(sum(cgst), 0) cgst, coalesce(sum(sgst), 0) sgst, coalesce(sum(igst), 0) igst,
           coalesce(sum(round(market_price * qty, 2)), 0) market
    from public.quotation_lines where quotation_id = p_quote
  ) s
  where qt.id = p_quote;

  update public.quotations set other_package_total = public.quote_other_total(p_quote) where id = p_quote;
end $$;

-- The installation lines of an unsent quote, from its own rate card (BR-F3): one per fitting being
-- worked on, none under Basic. The restoration lines are never touched.
create or replace function public.sync_installation_lines(p_quote uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare q public.quotations%rowtype; v_missing text;
begin
  select * into q from public.quotations where id = p_quote;
  delete from public.quotation_lines where quotation_id = p_quote and kind = 'installation';
  if q.service_package <> 'full' then return; end if;

  select string_agg(distinct ft.name, ', ') into v_missing
  from public.quotation_lines l join public.fittings f on f.id = l.fitting_id join public.fitting_types ft on ft.id = f.fitting_type_id
  where l.quotation_id = p_quote and l.kind = 'work'
    and not exists (select 1 from public.installation_prices ip where ip.rate_card_id = q.rate_card_id and ip.fitting_type_id = f.fitting_type_id);
  if v_missing is not null then
    raise exception 'Rate card v% has no installation price for: %. Re-price the survey on a newer rate card, or keep the quotation Basic (BR-F3)',
      (select version from public.rate_cards where id = q.rate_card_id), v_missing using errcode = '23514';
  end if;

  insert into public.quotation_lines (quotation_id, kind, fitting_id, assessment_id, unit_label, description, qty,
    unit_price, line_total, gst_rate, hsn_sac, sort_order)
  select p_quote, 'installation', l.fitting_id, l.assessment_id, l.unit_label, ft.name || ' — Dismantling & installation', l.qty,
         ip.price, round(l.qty * ip.price, 2), ip.gst_rate, ip.hsn_sac, 100000 + l.sort_order   -- after all the restoration work
  from public.quotation_lines l
  join public.fittings f on f.id = l.fitting_id
  join public.fitting_types ft on ft.id = f.fitting_type_id
  join public.installation_prices ip on ip.rate_card_id = q.rate_card_id and ip.fitting_type_id = f.fitting_type_id
  where l.quotation_id = p_quote and l.kind = 'work';
end $$;
revoke execute on function public.sync_installation_lines(uuid) from public, anon, authenticated;

-- unchanged apart from the installation lines
create or replace function public.fill_quote_lines(p_quote uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_survey uuid;
begin
  select survey_id into v_survey from public.quotations where id = p_quote;
  delete from public.quotation_lines where quotation_id = p_quote;

  insert into public.quotation_lines (quotation_id, fitting_id, assessment_id, unit_label, description,
    work_type_id, finish_id, unit_price, line_total, price_replace_eurobrass, market_price, gst_rate, hsn_sac, sort_order)
  select p_quote, f.id, a.id, coalesce(pu.label, f.unit_label),
         ft.name || ' — ' || w.name || coalesce(' (' || fi.name || ')', ''),
         w.id, a.finish_id, a.price_recommended, a.price_recommended, a.price_replace_eurobrass,
         a.price_market_replacement,
         coalesce(i.gst_rate, 18.00), i.hsn_sac,
         row_number() over (order by coalesce(pu.label, f.unit_label), ft.sort_order, f.captured_at)
  from public.fittings f
  join public.assessments a on a.fitting_id = f.id and a.recommended <> 'no_action'
  join public.fitting_types ft on ft.id = f.fitting_type_id
  join public.work_types w on w.code = a.recommended::text
  left join public.finishes fi on fi.id = a.finish_id
  left join public.property_units pu on pu.id = f.property_unit_id
  left join lateral (
    select ri.gst_rate, ri.hsn_sac from public.rate_card_items ri
    where ri.rate_card_id = a.rate_card_id and ri.fitting_type_id = f.fitting_type_id and ri.work_type_id = w.id
      and (ri.finish_id = coalesce(a.finish_id, f.current_finish_id) or ri.finish_id is null)
    order by (ri.finish_id is null) limit 1
  ) i on true
  where f.survey_id = v_survey;

  if not exists (select 1 from public.quotation_lines where quotation_id = p_quote) then
    raise exception 'Every fitting is "no action" — there is nothing to quote' using errcode = '23514';
  end if;

  perform public.sync_installation_lines(p_quote);
  perform public.recompute_quote(p_quote);
end $$;

-- BR-F1, BR-F2: choose the package on a draft
create or replace function public.set_quote_package(p_quote uuid, p_package text)
returns void language plpgsql security definer set search_path = '' as $$
declare q public.quotations%rowtype; v_gap text;
begin
  select * into q from public.quotations where id = p_quote for update;
  if not found then raise exception 'Quote not found' using errcode = 'P0002'; end if;
  if not public.can_edit_quote(p_quote) then raise exception 'Not your quote' using errcode = '42501'; end if;
  if q.status <> 'draft' then
    raise exception 'The package can only be changed on a draft; make a new version first (BR-F1)' using errcode = '22023';
  end if;
  if p_package is null or p_package not in ('basic', 'full') then
    raise exception 'Choose Basic or Full service' using errcode = '22023';
  end if;
  v_gap := case when p_package = 'full' then public.full_service_gap(p_quote) end;
  if v_gap is not null and v_gap <> 'no_price' then      -- a missing price is named by sync_installation_lines()
    raise exception 'Full service is not available in this property''s area (BR-F2)' using errcode = '22023';
  end if;
  update public.quotations set service_package = p_package where id = p_quote;
  perform public.sync_installation_lines(p_quote);
  perform public.recompute_quote(p_quote);
end $$;
revoke execute on function public.set_quote_package(uuid, text) from public, anon;
grant execute on function public.set_quote_package(uuid, text) to authenticated;

-- unchanged apart from carrying the package and its lines
create or replace function public.create_quote_version(p_quote uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare q public.quotations%rowtype; v_new uuid;
begin
  select * into q from public.quotations where id = p_quote for update;
  if not found then raise exception 'Quote not found' using errcode = 'P0002'; end if;
  if not public.can_edit_quote(p_quote) then raise exception 'Not your quote' using errcode = '42501'; end if;
  if q.status = 'approved' then
    raise exception 'An approved quote is final; changes need a change order (BR-Q7)' using errcode = '42501';
  end if;
  if q.status not in ('sent','expired','rejected') then
    raise exception 'Only a sent, expired or rejected quote gets a new version — edit the draft instead' using errcode = '22023';
  end if;

  insert into public.quotations (quote_no, version, supersedes_id, survey_id, lead_id, customer_id, property_id,
                                 rate_card_id, discount_pct, service_package, created_by)
  values (q.quote_no, q.version + 1, q.id, q.survey_id, q.lead_id, q.customer_id, q.property_id,
          q.rate_card_id, q.discount_pct, q.service_package, (select auth.uid()))
  returning id into v_new;

  insert into public.quotation_lines (quotation_id, kind, fitting_id, assessment_id, unit_label, description, work_type_id,
    finish_id, qty, unit_price, line_total, price_replace_eurobrass, market_price, gst_rate, hsn_sac, sort_order)
  select v_new, kind, fitting_id, assessment_id, unit_label, description, work_type_id,
    finish_id, qty, unit_price, line_total, price_replace_eurobrass, market_price, gst_rate, hsn_sac, sort_order
  from public.quotation_lines where quotation_id = q.id;

  update public.quotations set status = 'superseded' where id = q.id;
  perform public.recompute_quote(v_new);
  return v_new;
end $$;

-- unchanged apart from the BR-F2 check and fixing the other package's total
create or replace function public.freeze_quote_for_issue(p_quote uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  q        public.quotations%rowtype;
  v_terms  jsonb := (select value from public.settings where key = 'warranty_terms');
  v_days   int   := coalesce((select (value #>> '{}')::int from public.settings where key = 'quote_validity_days'), 15);
begin
  select * into q from public.quotations where id = p_quote for update;
  if not found then raise exception 'Quote not found' using errcode = 'P0002'; end if;
  if not public.can_edit_quote(p_quote) then raise exception 'Not your quote' using errcode = '42501'; end if;
  if q.status = 'pending_approval' then
    raise exception 'The discount is waiting for approval — the quote cannot be sent yet (BR-A6)' using errcode = '22023';
  end if;
  if q.status <> 'draft' then raise exception 'Only a draft can be issued' using errcode = '22023'; end if;
  -- BR-S12: the survey behind the quote is approved first
  if public.survey_approval_required() and exists (
       select 1 from public.surveys s where s.id = q.survey_id and s.mode = 'onsite' and s.approval_status is distinct from 'approved') then
    raise exception 'The survey behind this quote is waiting for approval (BR-S12)' using errcode = '22023';
  end if;
  -- BR-F2: checked again here, the area may have closed since the package was chosen
  if q.service_package = 'full' and public.full_service_gap(p_quote) is not null then
    raise exception 'Full service is no longer available in this area; change the quotation to Basic (BR-F2)' using errcode = '22023';
  end if;
  if v_terms is null or jsonb_typeof(v_terms) <> 'object' or length(coalesce(v_terms ->> 'text', '')) = 0 then
    raise exception 'Warranty terms are not loaded yet (client input A10)' using errcode = '55000';
  end if;

  update public.quotations set
    issued_at = now(), other_package_total = public.quote_other_total(p_quote),
    valid_until = (now() at time zone 'Asia/Kolkata')::date + v_days,          -- BR-Q1
    terms_text = v_terms ->> 'text', terms_version = v_terms ->> 'version',  -- BR-Q3
    warranty_mechanical_days = (v_terms ->> 'mechanical_days')::int,
    warranty_finish_days     = (v_terms ->> 'finish_days')::int
  where id = p_quote;

  return (select jsonb_build_object('issued_at', issued_at, 'valid_until', valid_until, 'terms_version', terms_version)
          from public.quotations where id = p_quote);
end $$;

-- ---------------------------------------------------------------------------
-- The customer asks for the other package; staff answer with a new version
-- ---------------------------------------------------------------------------
create table public.quote_package_requests (
  id           uuid primary key default gen_random_uuid(),
  quotation_id uuid not null unique references public.quotations(id),
  package      text not null check (package in ('basic', 'full')),
  requested_by uuid not null default auth.uid(),
  requested_at timestamptz not null default now()
);
alter table public.quote_package_requests enable row level security;
create policy quote_package_requests_select on public.quote_package_requests for select to authenticated
  using (exists (select 1 from public.quotations q where q.id = quote_package_requests.quotation_id));

create or replace function public.request_other_package(p_quote uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare q public.quotations%rowtype; v_want text; v_new uuid;
begin
  select * into q from public.quotations where id = p_quote;
  if not found or q.status in ('draft', 'pending_approval') or not coalesce(q.customer_id = any ((select public.my_customer_ids())::uuid[]), false) then
    raise exception 'Quote not found' using errcode = 'P0002';
  end if;
  if q.status <> 'sent' or q.valid_until < (now() at time zone 'Asia/Kolkata')::date or q.other_package_total is null then
    raise exception 'The other package cannot be requested on this quotation' using errcode = '22023';
  end if;
  v_want := case q.service_package when 'full' then 'basic' else 'full' end;
  insert into public.quote_package_requests (quotation_id, package) values (p_quote, v_want)
  on conflict (quotation_id) do nothing returning id into v_new;
  if v_new is not null then
    perform public.notify_team('TN25', 'Customer asked for ' || case v_want when 'full' then 'Full service' else 'Basic' end,
      q.quote_no || ' v' || q.version || ' — ' || coalesce((select name from public.properties where id = q.property_id), 'a property') || '. Send a new version.',
      'quotations', p_quote, 'TN25:' || p_quote, (select surveyor_id from public.surveys where id = q.survey_id));
  end if;
  return v_want;
end $$;
revoke execute on function public.request_other_package(uuid) from public, anon;
grant execute on function public.request_other_package(uuid) to authenticated;

insert into public.notification_rules (code, trigger_event, template_code, channel, category, audience, is_active, quiet_hours) values
  ('TN25', 'package_requested', null, 'in_app', null, 'admin_and_surveyor', true, false)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
-- Whatever counts quote lines as fittings counts the restoration lines only
-- ---------------------------------------------------------------------------
create or replace function public.quote_line_product() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.product_id is null and new.fitting_id is not null and new.kind = 'work' then
    select product_id into new.product_id from public.fittings where id = new.fitting_id;
  end if;
  return new;
end $$;

create or replace function public.on_handover() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u record; c record; v_fittings int; v_mech int; v_fin int; v_terms jsonb;
begin
  select ju.job_id, ju.property_unit_id, j.customer_id, j.quotation_id, pu.label into u
  from public.job_units ju join public.jobs j on j.id = ju.job_id join public.property_units pu on pu.id = ju.property_unit_id
  where ju.id = new.job_unit_id;
  if u.quotation_id is not null then
    select warranty_mechanical_days, warranty_finish_days into v_mech, v_fin from public.quotations where id = u.quotation_id;
    select count(*) into v_fittings from public.quotation_lines where quotation_id = u.quotation_id and unit_label = u.label and kind = 'work';
  else
    v_terms := (select value from public.settings where key = 'warranty_terms');
    v_mech := (v_terms ->> 'mechanical_days')::int; v_fin := (v_terms ->> 'finish_days')::int;
    select count(*) into v_fittings from public.demos d join public.demo_items i on i.demo_id = d.id
      join public.fittings f on f.id = i.fitting_id where d.job_id = u.job_id and f.property_unit_id = u.property_unit_id;
  end if;
  select * into c from public.customer_contact(u.customer_id);
  perform public.notify_customer('CN11', c.phone, null, u.customer_id, 'jobs', u.job_id,
    jsonb_build_object('name', split_part(c.name, ' ', 1), 'unit', public.unit_noun(u.customer_id) || ' ' || u.label,
                       'fittings', v_fittings,
                       'warranty', concat_ws(' · ',
                         case when v_mech is not null then round(v_mech / 30.4) || ' months mechanical' end,
                         case when v_fin is not null then round(v_fin / 30.4) || ' months finish' end)),
    'CN11:' || new.id);
  return null;
end $$;

create or replace view public.v_account_summary with (security_invoker = true) as
select c.id as customer_id,
  coalesce((select sum(i.total) from public.invoices i where i.customer_id = c.id and i.status not in ('draft', 'cancelled')), 0) as lifetime_billed,
  coalesce((select sum(i.amount_paid) from public.invoices i where i.customer_id = c.id and i.status <> 'cancelled'), 0) as lifetime_paid,
  coalesce((select sum(q.total) from public.quotations q where q.customer_id = c.id and q.status = 'sent'), 0) as open_proposal_value,
  coalesce((select sum(q.total) from public.quotations q where q.customer_id = c.id and q.status = 'approved'), 0) as approved_value,
  coalesce((select sum(q.discount_amount) from public.quotations q where q.customer_id = c.id and q.status = 'approved'), 0) as discount_total,
  (select count(*) from public.jobs j where j.customer_id = c.id)::int as jobs_total,
  (select count(*) from public.jobs j where j.customer_id = c.id and j.status = 'completed')::int as jobs_done,
  (select max(j.actual_end) from public.jobs j where j.customer_id = c.id) as last_work_on,
  (select count(*) from public.job_units u join public.jobs j on j.id = u.job_id
    where j.customer_id = c.id and u.status = 'back_in_service')::int as rooms_restored,
  (select count(*) from public.quotation_lines l join public.quotations q on q.id = l.quotation_id
    where q.customer_id = c.id and q.status = 'approved' and l.kind = 'work')::int as fittings_ordered,
  (select count(*) from public.surveys s join public.properties p on p.id = s.property_id
    where p.customer_id = c.id and s.status = 'submitted')::int as assessments_done,
  (select count(*) from public.service_requests r where r.customer_id = c.id and r.status not in ('resolved', 'closed'))::int as open_service_requests,
  (select min(l.created_at) from public.leads l where l.customer_id = c.id) as first_enquiry_at,
  (select s.name from public.leads l join public.lead_sources s on s.id = l.source_id
    where l.customer_id = c.id order by l.created_at limit 1) as first_source
from public.customers c;

create or replace function public.report_products(p_since timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  perform public._report_guard();
  select coalesce(jsonb_agg(t order by t.value desc), '[]') into v from (
    select ft.name as fitting, coalesce(w.name, case l.kind when 'installation' then 'Dismantling & installation' end) as work, count(*) as lines, coalesce(sum(l.qty), 0) as qty, coalesce(sum(l.line_total), 0) as value
    from public.quotation_lines l
    join public.quotations q on q.id = l.quotation_id and q.status = 'approved' and q.created_at >= p_since
    left join public.fittings f on f.id = l.fitting_id
    left join public.fitting_types ft on ft.id = f.fitting_type_id
    left join public.work_types w on w.id = l.work_type_id
    group by ft.name, w.name, l.kind) t;
  return jsonb_build_object('products', v);
end $$;
