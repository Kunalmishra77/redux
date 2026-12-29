-- CR-002 phase 3 · BR-F4, F5: contractor visits, payouts and the job rules of a Full service job.
begin;
create extension if not exists pgtap with schema extensions;
select plan(55);

-- ── fixtures (written as the system; the flows under test run as each role) ─
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@test.local'),
  ('00000000-0000-0000-0000-0000000000c1', 'exec1@test.local'),
  ('00000000-0000-0000-0000-0000000000b1', 'surveyor1@test.local'),
  ('00000000-0000-0000-0000-0000000000b2', 'surveyor2@test.local'),
  ('00000000-0000-0000-0000-0000000000f1', 'portal1@test.local');
insert into public.profiles (id, full_name) values
  ('00000000-0000-0000-0000-0000000000a1', 'Admin'), ('00000000-0000-0000-0000-0000000000c1', 'Exec One'),
  ('00000000-0000-0000-0000-0000000000b1', 'Surveyor One'), ('00000000-0000-0000-0000-0000000000b2', 'Surveyor Two');
insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'super_admin'), ('00000000-0000-0000-0000-0000000000c1', 'cc_exec'),
  ('00000000-0000-0000-0000-0000000000b1', 'surveyor'), ('00000000-0000-0000-0000-0000000000b2', 'surveyor');

insert into public.cities (id, name, state_code) values
  ('10000000-0000-0000-0000-0000000000d1', 'Quote Test Delhi', '07'),
  ('10000000-0000-0000-0000-0000000000d2', 'Quote Test Gurugram', '06');
insert into public.fitting_types (id, code, name) values ('40000000-0000-0000-0000-000000000001', 'q_test_basin', 'Basin mixer');
insert into public.finishes (id, code, name) values ('41000000-0000-0000-0000-000000000001', 'q_test_chrome', 'Chrome');

update public.rate_cards set is_active = false where is_active;
insert into public.rate_cards (id, version, effective_from)
values ('42000000-0000-0000-0000-000000000001', 9001, current_date);   -- draft: prices first, then activate
insert into public.rate_card_items (rate_card_id, fitting_type_id, work_type_id, finish_id, price, gst_rate, hsn_sac)
select '42000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', w.id,
       '41000000-0000-0000-0000-000000000001', p, 18.00, '998719'
from (values ('restore_finish', 1500.00), ('replace_eurobrass', 6000.00)) v(code, p)
join public.work_types w on w.code = v.code;
insert into public.market_prices (rate_card_id, fitting_type_id, price)
values ('42000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 9000.00);
insert into public.installation_prices (rate_card_id, fitting_type_id, price, gst_rate, hsn_sac)
values ('42000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 2000, 18, '998731');
update public.rate_cards set is_active = true, activated_at = now() where id = '42000000-0000-0000-0000-000000000001';

insert into public.lead_sources (code, name) values ('website', 'Website') on conflict do nothing;
insert into public.leads (id, phone, source_id, status, assigned_to) values
  ('20000000-0000-0000-0000-000000000001', '+919860000001', (select id from public.lead_sources where code = 'website'),
   'contacted', '00000000-0000-0000-0000-0000000000c1');
insert into public.customers (id, lead_id, name, type, is_prospect, converted_at) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Orchid', 'hotel', false, now()),
  ('30000000-0000-0000-0000-000000000002', null, 'Gurugram Hotel', 'hotel', true, null);
insert into public.customer_contacts (customer_id, user_id, name, phone)
values ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000f1', 'CE', '+919860000001');
insert into public.properties (id, customer_id, name, address, city_id) values
  ('31000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Orchid Delhi', 'Janpath', '10000000-0000-0000-0000-0000000000d1'),
  ('31000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'Hotel GGN', 'Golf Course Rd', '10000000-0000-0000-0000-0000000000d2');
insert into public.surveys (id, lead_id, property_id, surveyor_id, scheduled_at, slot_end_at, status, submitted_at) values
  ('32000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '31000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-0000000000b1', now() - interval '2 days', now() - interval '2 days' + interval '2 hours', 'submitted', now()),
  ('32000000-0000-0000-0000-000000000002', null, '31000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-0000000000b1', now() - interval '3 days', now() - interval '3 days' + interval '2 hours', 'submitted', now());
update public.leads set status = 'survey_booked' where id = '20000000-0000-0000-0000-000000000001';
update public.leads set status = 'surveyed'      where id = '20000000-0000-0000-0000-000000000001';
insert into public.fittings (id, survey_id, unit_label, fitting_type_id, current_finish_id, idem_key, captured_at) values
  ('50000000-0000-0000-0000-000000000001', '32000000-0000-0000-0000-000000000001', '204', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f1', now()),
  ('50000000-0000-0000-0000-000000000002', '32000000-0000-0000-0000-000000000001', '205', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f2', now()),
  ('50000000-0000-0000-0000-000000000003', '32000000-0000-0000-0000-000000000002', '101', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f3', now());
insert into public.assessments (fitting_id, recommended, rate_card_id, price_recommended, price_replace_eurobrass, price_market_replacement) values
  ('50000000-0000-0000-0000-000000000001', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000),
  ('50000000-0000-0000-0000-000000000003', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000);

select public.expire_quotes();   -- whatever is already overdue on this database, so the sweep below counts only ours

create temp table t (k text primary key, v uuid) on commit drop;
grant all on t to authenticated;

insert into public.assessments (fitting_id, recommended, rate_card_id, price_recommended, price_replace_eurobrass, price_market_replacement)
values ('50000000-0000-0000-0000-000000000002', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000);
update public.settings set value = '{"text":"Test terms","version":"t1","mechanical_days":365,"finish_days":730}' where key = 'warranty_terms';
insert into public.settings (key, value) values ('warranty_terms', '{"text":"Test terms","version":"t1","mechanical_days":365,"finish_days":730}') on conflict (key) do nothing;
update public.surveys set approval_status = 'approved' where id in ('32000000-0000-0000-0000-000000000001', '32000000-0000-0000-0000-000000000002');

create function pg_temp.q(p text) returns uuid language sql as $$ select v from t where k = p $$;
create function pg_temp.lines(p text) returns text language sql as $$
  select string_agg(kind || ':' || line_total, ' ' order by sort_order) from public.quotation_lines where quotation_id = pg_temp.q(p) $$;
create function pg_temp.money(p text) returns numeric[] language sql as $$
  select array[subtotal, total, you_save, other_package_total] from public.quotations where id = pg_temp.q(p) $$;
create function pg_temp.as_user(p_sub text, p_role text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p_sub, 'user_role', p_role, 'role', 'authenticated')::text, true) $$;

set local role authenticated;


-- an approved Full service job (rooms 204, 205) and an approved Basic one (room 101)
select pg_temp.as_user('a1', 'super_admin');
update public.cities set full_service_enabled = true where id = '10000000-0000-0000-0000-0000000000d1';
insert into t values ('k', public.save_contractor('{"name":"Ramesh","phone":"+919811100001","default_payout":"600","city_ids":["10000000-0000-0000-0000-0000000000d1"]}'));
insert into t values ('k2', public.save_contractor('{"name":"Suresh","phone":"+919811100002","city_ids":["10000000-0000-0000-0000-0000000000d1"]}'));
insert into t values ('far', public.save_contractor('{"name":"Far Away","phone":"+919811100003","city_ids":["10000000-0000-0000-0000-0000000000d2"]}'));
insert into t values ('q', public.create_quote_from_survey('32000000-0000-0000-0000-000000000001'));
insert into t values ('g', public.create_quote_from_survey('32000000-0000-0000-0000-000000000002'));
select public.set_quote_package(pg_temp.q('q'), 'full');
select public.set_quote_discount(pg_temp.q('q'), 5);
select public.freeze_quote_for_issue(v) from t where k in ('q', 'g');
select public.mark_quote_sent(v, 'quotes/' || k || '.pdf', repeat('a', 64)) from t where k in ('q', 'g');
reset role;
insert into public.customer_contacts (customer_id, name, phone) values ('30000000-0000-0000-0000-000000000002', 'GGN CE', '+919860000002');
update public.quotations set status = 'approved' where id in (pg_temp.q('q'), pg_temp.q('g'));
insert into public.property_units (property_id, label) values
  ('31000000-0000-0000-0000-000000000001', '204'), ('31000000-0000-0000-0000-000000000001', '205'), ('31000000-0000-0000-0000-000000000002', '101')
on conflict do nothing;
insert into public.jobs (job_no, quotation_id, customer_id, property_id, created_at) values
  ('J-FULL', pg_temp.q('q'), '30000000-0000-0000-0000-000000000001', '31000000-0000-0000-0000-000000000001', now() - interval '5 days'),
  ('J-BASIC', pg_temp.q('g'), '30000000-0000-0000-0000-000000000002', '31000000-0000-0000-0000-000000000002', now() - interval '5 days');
insert into t select 'job', id from public.jobs where job_no = 'J-FULL';
insert into t select 'basic', id from public.jobs where job_no = 'J-BASIC';
insert into public.job_units (job_id, property_unit_id) select pg_temp.q('job'), id from public.property_units where property_id = '31000000-0000-0000-0000-000000000001' and label in ('204', '205');
insert into public.job_units (job_id, property_unit_id) select pg_temp.q('basic'), id from public.property_units where property_id = '31000000-0000-0000-0000-000000000002' and label = '101';
insert into t select 'u' || pu.label, u.id from public.job_units u join public.property_units pu on pu.id = u.property_unit_id where u.job_id in (pg_temp.q('job'), pg_temp.q('basic'));
create function pg_temp.visit(p_kind text, p_who text, p_units text[], p_day int, p_payout text, p_id uuid default null) returns uuid language sql as $$
  select public.save_assignment(jsonb_build_object('id', p_id, 'job_id', pg_temp.q('job'), 'kind', p_kind, 'contractor_id', pg_temp.q(p_who),
    'planned_date', (now() at time zone 'Asia/Kolkata')::date + p_day, 'agreed_payout', p_payout,
    'unit_ids', (select coalesce(jsonb_agg(pg_temp.q(x)), '[]') from unnest(p_units) x))) $$;
create function pg_temp.checks(p text) returns uuid language sql as $$
  select public.record_handover(jsonb_build_object('job_unit_id', pg_temp.q(p), 'leak_check', true, 'operation_check', true, 'finish_check', true, 'customer_name', 'CE')) $$;
set local role authenticated;

-- ── BR-F4: a Full service room waits for the contractor ────────────────────
select throws_like($$ select public.move_unit_stage(pg_temp.q('u204'), 'removal_pickup') $$, '%dismantling as done%', 'BR-F4: not collected before dismantling is done');
select lives_ok($$ select public.move_unit_stage(pg_temp.q('u101'), 'removal_pickup') $$, 'a Basic job moves as it always did');

-- ── Planning ───────────────────────────────────────────────────────────────
select pg_temp.as_user('b1', 'surveyor');
select throws_ok($$ select pg_temp.visit('dismantle', 'k', '{u204}', 1, '600') $$, '42501', null, 'a surveyor does not plan visits');
select pg_temp.as_user('a1', 'super_admin');
select throws_ok($$ select public.save_assignment(jsonb_build_object('job_id', pg_temp.q('basic'), 'kind', 'dismantle', 'contractor_id', pg_temp.q('far'), 'planned_date', current_date, 'agreed_payout', '1', 'unit_ids', jsonb_build_array(pg_temp.q('u101')))) $$,
  '22023', null, 'a Basic job has no contractor visits');
select throws_like($$ select pg_temp.visit('dismantle', 'far', '{u204}', 1, '600') $$, '%covers this property%', 'the contractor covers the city');
select throws_ok($$ select pg_temp.visit('dismantle', 'k', '{}', 1, '600') $$, '23514', null, 'a visit names its rooms');
select throws_like($$ select pg_temp.visit('dismantle', 'k', '{u101}', 1, '600') $$, '%does not belong%', '… of this job');
select throws_ok($$ select pg_temp.visit('dismantle', 'k', '{u204}', 1, '-1') $$, '23514', null, 'a payout is not negative');
select is((select array_agg(plan_dismantle and plan_install and waiting_for = 'dismantle') from public.job_visit_needs(pg_temp.q('job'))), array[true, true], 'both rooms need both visits, and wait for dismantling');
select is_empty($$ select 1 from public.job_visit_needs(pg_temp.q('basic')) $$, 'a Basic job needs none');
insert into t values ('d', pg_temp.visit('dismantle', 'k', '{u204,u205}', -1, '1200'));
select throws_like($$ select pg_temp.visit('dismantle', 'k2', '{u205}', 1, '600') $$, '%Already planned or done for: 205%', 'a room has one live visit of each kind');

-- ── BR-F5: who sees what ───────────────────────────────────────────────────
select is((select array[contractor, status, cardinality(unit_ids)::text] from public.job_contractor_visits(pg_temp.q('job'))), array['Ramesh', 'assigned', '2'], 'the Super Admin sees the visit');
select is((select array[charged, agreed, paid, margin] from public.job_installation_margin(pg_temp.q('job'))), array[3800.00, 1200.00, 0, 2600.00]::numeric[], 'margin = installation after the 5% discount, before GST, less payouts');
select pg_temp.as_user('b1', 'surveyor');
select is((select count(*)::int from public.job_contractor_visits(pg_temp.q('job'))), 1, 'the job''s surveyor sees who comes and when');
select is((select count(*)::int from public.contractor_assignments), 1, '… and the visit itself');
select is_empty($$ select 1 from public.contractor_payouts $$, 'BR-F5: … but no payout');
select throws_ok($$ select * from public.job_installation_margin(pg_temp.q('job')) $$, '42501', null, 'BR-F5: … nor the margin');
select throws_ok($$ insert into public.contractor_assignments (job_id, contractor_id, kind, planned_date) values (pg_temp.q('job'), pg_temp.q('k'), 'install', current_date) $$, '42501', null, 'visits are written by the functions only');
select pg_temp.as_user('b2', 'surveyor');
select is_empty($$ select 1 from public.job_contractor_visits(pg_temp.q('job')) $$, 'another surveyor sees nothing');
select throws_ok($$ select public.complete_assignment(pg_temp.q('d')) $$, 'P0002', null, '… and records nothing');
select pg_temp.as_user('c1', 'cc_exec');
select is((select count(*)::int from public.job_contractor_visits(pg_temp.q('job'))), 1, 'a care executive sees the visit, to answer the customer');
select is_empty($$ select 1 from public.contractor_payouts $$, 'BR-F5: … but no payout');
select pg_temp.as_user('f1', 'customer');
select is_empty($$ select 1 from public.job_contractor_visits(pg_temp.q('job')) $$, 'a customer does not see contractors');
select is_empty($$ select 1 from public.contractor_assignments $$, '… in the table either');
select is_empty($$ select 1 from public.contractor_payouts $$, 'BR-F5: … nor payouts');

-- ── TN26: the date passed and nothing was recorded ─────────────────────────
reset role;
select set_config('request.jwt.claims', '', true);
select public.sweep_job_delays();
select public.sweep_job_delays();
select is((select count(*)::int from public.team_notifications where rule_code = 'TN26' and entity_id = pg_temp.q('job') and user_id = '00000000-0000-0000-0000-0000000000a1'), 1, 'TN26: an overdue visit alerts the Super Admin once');
set local role authenticated;

-- ── Recording the work ─────────────────────────────────────────────────────
select pg_temp.as_user('a1', 'super_admin');
select throws_ok($$ select public.save_payout(pg_temp.q('d'), 1200, current_date, 'UPI 1') $$, '22023', null, 'BR-F5: not paid before the work is done');
select public.block_unit(pg_temp.q('u205'), 'civil_work', null);
select pg_temp.as_user('b1', 'surveyor');
select throws_like($$ select public.complete_assignment(pg_temp.q('d')) $$, '%Blocked: 205%', 'a blocked room was not worked on');
select public.unblock_unit(pg_temp.q('u205'));
select throws_ok($$ select public.complete_assignment(pg_temp.q('d'), now() + interval '1 day') $$, '23514', null, 'work is not done in the future');
select throws_ok($$ select public.complete_assignment(pg_temp.q('d'), now() - interval '9 days') $$, '23514', null, '… nor before the job');
select lives_ok($$ select public.complete_assignment(pg_temp.q('d'), now() - interval '3 hours') $$, 'the surveyor of the job records it as done');
select is((select count(*)::int from public.job_units where job_id = pg_temp.q('job') and downtime_from = now() - interval '3 hours' and current_stage = 'dates_confirmed'), 2, '§4.5: downtime starts when the fittings came off, not at collection');
select throws_ok($$ select public.cancel_assignment(pg_temp.q('d'), 'x') $$, '42501', null, 'a surveyor does not cancel visits');

-- ── Marked done by mistake; the contractor drops out ───────────────────────
select pg_temp.as_user('a1', 'super_admin');
select throws_ok($$ select public.cancel_assignment(pg_temp.q('d'), ' ') $$, '23514', null, 'cancelling needs a reason');
select public.cancel_assignment(pg_temp.q('d'), 'Ramesh did not come');
select is((select count(*)::int from public.job_units where job_id = pg_temp.q('job') and downtime_from is null), 2, 'undoing the dismantling stops the clock it started');
select is((select agreed from public.job_installation_margin(pg_temp.q('job'))), 0::numeric, 'a cancelled visit owes nothing');
select throws_ok($$ select public.save_payout(pg_temp.q('d'), 1200) $$, '22023', null, '… and cannot be paid');
insert into t values ('d2', pg_temp.visit('dismantle', 'k2', '{u204,u205}', 0, '1200'));
select is((select array_agg(status order by status) from public.job_contractor_visits(pg_temp.q('job'))), array['assigned', 'cancelled'], 'another contractor takes over and the history stays');
select is(pg_temp.visit('dismantle', 'k2', '{u204}', 0, '700', pg_temp.q('d2')), pg_temp.q('d2'), 'a room can be taken off a visit');
select public.complete_assignment(pg_temp.q('d2'));
select lives_ok($$ select public.move_unit_stage(pg_temp.q('u204'), 'removal_pickup') $$, 'BR-F4: dismantled, so it can be collected');
select throws_like($$ select public.move_unit_stage(pg_temp.q('u205'), 'removal_pickup') $$, '%dismantling as done%', 'BR-F4: … room by room');
select throws_like($$ select public.cancel_assignment(pg_temp.q('d2'), 'oops') $$, '%moved on%', 'not undone once the fittings have left');
insert into t values ('d3', pg_temp.visit('dismantle', 'k', '{u205}', 0, '500'));
select public.complete_assignment(pg_temp.q('d3'));
select public.move_unit_stage(pg_temp.q('u205'), 'removal_pickup');
reset role;
select is((select variables ->> 'stage' from public.messages where rule_code = 'CN10' and entity_id = pg_temp.q('job')), 'dismantled by our team and collected for the Eurobrass workshop', 'Full service: REDUX''s team did');
select is((select variables ->> 'stage' from public.messages where rule_code = 'CN10' and entity_id = pg_temp.q('basic') order by queued_at desc limit 1), 'dismantled by your team and collected for the Eurobrass workshop', 'Basic: the customer''s own team dismantled');
set local role authenticated;

-- ── Installation before handover ───────────────────────────────────────────
insert into t values ('i', pg_temp.visit('install', 'k2', '{u204}', 2, '800'));
select throws_like($$ select public.complete_assignment(pg_temp.q('i')) $$, '%not back yet for: 204%', 'nothing to install until the fittings are back');
select public.move_unit_stage(pg_temp.q('u204'), s) from unnest(array['at_eurobrass', 'quality_check', 'refit_test']::public.job_stage[]) s;
select throws_like($$ select pg_temp.checks('u204') $$, '%installation as done%', 'BR-F4: no handover before the installation');
select throws_like($$ select public.complete_assignment(pg_temp.q('i'), now() - interval '1 hour') $$, '%before the fittings were returned%', 'nor installed before they were returned');
select public.complete_assignment(pg_temp.q('i'));

-- the finish fails: back to the workshop, and it must be installed again
select public.move_unit_stage(pg_temp.q('u204'), 'quality_check', null, 'Finish failed');
select is((select plan_install from public.job_visit_needs(pg_temp.q('job')) where job_unit_id = pg_temp.q('u204')), true, 'back in the workshop: the next installation can be planned');
reset role;
update public.contractor_assignments set done_at = now() - interval '2 hours' where id = pg_temp.q('i');   -- the clock stands still inside a test
set local role authenticated;
select public.move_unit_stage(pg_temp.q('u204'), 'refit_test');
select throws_like($$ select pg_temp.checks('u204') $$, '%installation as done%', 'BR-F4: after rework the old installation does not count');
insert into t values ('i2', pg_temp.visit('install', 'k', '{u204}', 2, '300'));
select public.complete_assignment(pg_temp.q('i2'));
select lives_ok($$ select pg_temp.checks('u204') $$, 'BR-F4: installed again → handed over');
select is((select current_stage::text from public.job_units where id = pg_temp.q('u204')), 'warranty_active', '… with its warranty');
select throws_like($$ select pg_temp.visit('install', 'k', '{u204}', 1, '1') $$, '%Too late%', 'nothing more to plan for a handed-over room');

-- ── Paying ─────────────────────────────────────────────────────────────────
select throws_ok($$ select public.save_payout(pg_temp.q('i'), 800, current_date + 3, null) $$, '23514', null, 'a payment is not dated ahead');
select public.save_payout(pg_temp.q('i'), 750, (now() at time zone 'Asia/Kolkata')::date, 'UPI 4471');
select is((select array[agreed, paid] from public.job_installation_margin(pg_temp.q('job'))), array[2250.00, 750.00]::numeric[], 'every visit that was not cancelled counts, including the repeat');
select pg_temp.as_user('b1', 'surveyor');
select throws_ok($$ select public.save_payout(pg_temp.q('i'), 1) $$, '42501', null, 'BR-F5: a surveyor does not touch payouts');

select * from finish();
rollback;
