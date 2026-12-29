-- CR-002 phase 1 (D35) — supervisor approval of on-site surveys (BR-S12).
--
--   * submitting an on-site survey makes it 'pending'; the Super Admin approves it or sends it back
--   * the gate is at ISSUE: a draft quote may exist before approval, but cannot be issued
--   * approval covers evidence, recommendations and prices: a changed assessment is pending again,
--     and approving rebuilds unsent drafts, so what is issued is what was approved
--   * self-assessments keep their own review (BR-S11) and are not gated

alter table public.surveys
  add column approval_status text check (approval_status in ('pending', 'approved', 'sent_back')),
  add column approval_note   text,
  add column approval_by     uuid references public.profiles(id),
  add column approval_at     timestamptz,
  add constraint surveys_sent_back_has_note
    check (approval_status is distinct from 'sent_back' or length(trim(coalesce(approval_note, ''))) > 0);
create index surveys_approval_queue_idx on public.surveys (submitted_at) where approval_status = 'pending';
create index surveys_approval_by_idx on public.surveys (approval_by) where approval_by is not null;

-- surveys submitted before this release were already accepted by the office
update public.surveys set approval_status = 'approved' where mode = 'onsite' and status = 'submitted';

insert into public.settings (key, value, description) values
  ('survey_approval_required', 'true', 'BR-S12: an on-site survey must be approved before its quotation can be issued')
on conflict (key) do nothing;

insert into public.notification_rules (code, trigger_event, template_code, channel, category, audience, is_active, quiet_hours) values
  ('TN23', 'survey_to_approve', null, 'in_app', null, 'admin',    true, false),
  ('TN24', 'survey_decided',    null, 'in_app', null, 'surveyor', true, false)
on conflict (code) do nothing;

create or replace function public.survey_approval_required()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (value #>> '{}')::boolean from public.settings where key = 'survey_approval_required'), true);
$$;
revoke execute on function public.survey_approval_required() from public, anon;
grant execute on function public.survey_approval_required() to authenticated;

create or replace function public.survey_submitted_for_approval() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.approval_note := null; new.approval_by := null; new.approval_at := null;
  if not public.survey_approval_required() then
    new.approval_status := 'approved';
    return new;
  end if;
  new.approval_status := 'pending';
  perform public.notify_team('TN23', 'Survey to approve',
    coalesce((select name from public.properties where id = new.property_id), 'A property'),
    'surveys', new.id, 'TN23:' || new.id || ':' || extract(epoch from clock_timestamp()));
  return new;
end $$;
revoke execute on function public.survey_submitted_for_approval() from public, anon, authenticated;
create trigger trg_survey_submitted_for_approval before update of status on public.surveys
  for each row when (new.mode = 'onsite' and new.status = 'submitted' and old.status is distinct from 'submitted')
  execute function public.survey_submitted_for_approval();

-- A changed recommendation or price needs approval again. A phone re-sending the same assessment
-- (lost response, BR outbox retry) changes nothing and keeps the approval.
create or replace function public.assessment_reopens_approval() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s public.surveys%rowtype; v_quote uuid;
begin
  if tg_op = 'UPDATE'
     and (new.recommended, new.finish_id, new.rate_card_id, new.price_recommended, new.price_replace_eurobrass, new.price_market_replacement)
         is not distinct from
         (old.recommended, old.finish_id, old.rate_card_id, old.price_recommended, old.price_replace_eurobrass, old.price_market_replacement) then
    return null;
  end if;
  select sv.* into s from public.surveys sv join public.fittings f on f.survey_id = sv.id where f.id = new.fitting_id;
  if s.mode <> 'onsite' or s.approval_status is distinct from 'approved' or not public.survey_approval_required() then
    return null;
  end if;
  update public.surveys set approval_status = 'pending', approval_note = null, approval_by = null, approval_at = null where id = s.id;
  -- a draft already frozen for issue goes back to an ordinary draft
  for v_quote in select id from public.quotations where survey_id = s.id and status in ('draft', 'pending_approval') loop
    perform public.recompute_quote(v_quote);
  end loop;
  perform public.notify_team('TN23', 'Survey changed after approval',
    coalesce((select name from public.properties where id = s.property_id), 'A property') || ' — a recommendation or price changed',
    'surveys', s.id, 'TN23:' || s.id || ':' || extract(epoch from clock_timestamp()));
  return null;
end $$;
revoke execute on function public.assessment_reopens_approval() from public, anon, authenticated;
create trigger trg_assessment_reopens_approval after insert or update on public.assessments
  for each row execute function public.assessment_reopens_approval();

-- The lines of an unsent quote, built from its survey's assessments (was inside create_quote_from_survey)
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

  perform public.recompute_quote(p_quote);
end $$;
revoke execute on function public.fill_quote_lines(uuid) from public, anon, authenticated;

-- unchanged apart from the lines moving to fill_quote_lines()
create or replace function public.create_quote_from_survey(p_survey uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  s        public.surveys%rowtype;
  v_card   uuid;
  v_cards  int;
  v_q      uuid;
  v_missing int;
begin
  select * into s from public.surveys where id = p_survey;
  if not found then raise exception 'Survey not found' using errcode = 'P0002'; end if;
  if not (coalesce((select auth.jwt()) ->> 'user_role', '') = 'super_admin'
          or coalesce((select auth.uid()) = s.surveyor_id, false) or coalesce((select auth.uid()) = s.reviewer_id, false)) then
    raise exception 'Only the surveyor or reviewer of this assessment can quote it' using errcode = '42501';
  end if;
  if s.status <> 'submitted' then
    raise exception 'Submit the survey before quoting it' using errcode = '22023';
  end if;

  select count(*) into v_missing from public.fittings f
  where f.survey_id = p_survey and not exists (select 1 from public.assessments a where a.fitting_id = f.id);
  if v_missing > 0 then
    raise exception '% fitting(s) have no recommendation yet (BR-A1)', v_missing using errcode = '23514';
  end if;

  select count(distinct a.rate_card_id), min(a.rate_card_id::text)::uuid into v_cards, v_card
  from public.assessments a join public.fittings f on f.id = a.fitting_id where f.survey_id = p_survey;
  if v_cards <> 1 then
    raise exception 'Fittings were priced on different rate-card versions; re-price the survey first (BR-A3)'
      using errcode = '23514';
  end if;

  insert into public.quotations (quote_no, survey_id, lead_id, customer_id, property_id, rate_card_id, created_by)
  select 'Q-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(nextval('public.quote_no_seq')::text, 4, '0'),
         s.id, s.lead_id, p.customer_id, s.property_id, v_card, (select auth.uid())
  from public.properties p where p.id = s.property_id
  returning id into v_q;

  perform public.fill_quote_lines(v_q);
  -- BR-S11: a quotation closes the self-assessment review
  if s.mode <> 'onsite' then
    update public.surveys set review_status = 'priced', reviewer_id = coalesce(reviewer_id, (select auth.uid())) where id = p_survey;
  end if;
  return v_q;
end $$;

-- unchanged apart from the BR-S12 gate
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
  if v_terms is null or jsonb_typeof(v_terms) <> 'object' or length(coalesce(v_terms ->> 'text', '')) = 0 then
    raise exception 'Warranty terms are not loaded yet (client input A10)' using errcode = '55000';
  end if;

  update public.quotations set
    issued_at = now(),
    valid_until = (now() at time zone 'Asia/Kolkata')::date + v_days,          -- BR-Q1
    terms_text = v_terms ->> 'text', terms_version = v_terms ->> 'version',  -- BR-Q3
    warranty_mechanical_days = (v_terms ->> 'mechanical_days')::int,
    warranty_finish_days     = (v_terms ->> 'finish_days')::int
  where id = p_quote;

  return (select jsonb_build_object('issued_at', issued_at, 'valid_until', valid_until, 'terms_version', terms_version)
          from public.quotations where id = p_quote);
end $$;

-- BR-S12: the Super Admin approves a submitted survey, or sends it back to its surveyor with a note
create or replace function public.decide_survey(p_survey uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  s        public.surveys%rowtype;
  v_card   uuid;
  v_cards  int;
  v_missing int;
  v_quote  uuid;
  v_note   text := nullif(trim(coalesce(p_note, '')), '');
begin
  if not coalesce((select public.current_role_is('super_admin')), false) then
    raise exception 'Surveys are approved by the Super Admin' using errcode = '42501';
  end if;
  select * into s from public.surveys where id = p_survey for update;
  if not found or s.mode <> 'onsite' then raise exception 'Survey not found' using errcode = 'P0002'; end if;
  if s.status <> 'submitted' or (p_approve and s.approval_status = 'approved') then
    raise exception 'This survey is not waiting for approval' using errcode = '22023';
  end if;

  if p_approve then
    select count(*) into v_missing from public.fittings f
    where f.survey_id = p_survey and not exists (select 1 from public.assessments a where a.fitting_id = f.id);
    if v_missing > 0 then
      raise exception '% fitting(s) have no recommendation yet (BR-A1)', v_missing using errcode = '23514';
    end if;
    select count(distinct a.rate_card_id), min(a.rate_card_id::text)::uuid into v_cards, v_card
    from public.assessments a join public.fittings f on f.id = a.fitting_id where f.survey_id = p_survey;
    if v_cards <> 1 then
      raise exception 'Fittings were priced on different rate-card versions; re-price the survey first (BR-A3)' using errcode = '23514';
    end if;
    for v_quote in select id from public.quotations where survey_id = p_survey and status in ('draft', 'pending_approval') loop
      update public.quotations set rate_card_id = v_card where id = v_quote;
      perform public.fill_quote_lines(v_quote);
    end loop;
  else
    if v_note is null then
      raise exception 'Say what needs to change' using errcode = '23514';
    end if;
    if exists (select 1 from public.quotations where survey_id = p_survey and status not in ('draft', 'pending_approval')) then
      raise exception 'A quotation from this survey has already been sent, so it cannot go back' using errcode = '22023';
    end if;
  end if;

  update public.surveys set
    status          = case when p_approve then status else 'in_progress'::public.survey_status end,
    approval_status = case when p_approve then 'approved' else 'sent_back' end,
    approval_note   = v_note, approval_by = (select auth.uid()), approval_at = now()
  where id = p_survey;
  perform public.notify_team('TN24', case when p_approve then 'Survey approved' else 'Survey sent back' end,
    coalesce((select name from public.properties where id = s.property_id), 'A property') || coalesce(' — ' || v_note, ''),
    'surveys', p_survey, 'TN24:' || p_survey || ':' || extract(epoch from clock_timestamp()), s.surveyor_id);
end $$;
revoke execute on function public.decide_survey(uuid, boolean, text) from public, anon;
grant execute on function public.decide_survey(uuid, boolean, text) to authenticated;
