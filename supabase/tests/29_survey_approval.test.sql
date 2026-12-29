-- CR-002 phase 1 · BR-S12: an on-site survey is approved before its quotation is issued.
begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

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
   '00000000-0000-0000-0000-0000000000b1', now() - interval '2 days', now() - interval '2 days' + interval '2 hours', 'in_progress', null),
  ('32000000-0000-0000-0000-000000000002', null, '31000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-0000000000b1', now() - interval '3 days', now() - interval '3 days' + interval '2 hours', 'in_progress', null);
update public.leads set status = 'survey_booked' where id = '20000000-0000-0000-0000-000000000001';
insert into public.fittings (id, survey_id, unit_label, fitting_type_id, current_finish_id, idem_key, captured_at) values
  ('50000000-0000-0000-0000-000000000001', '32000000-0000-0000-0000-000000000001', '204', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f1', now()),
  ('50000000-0000-0000-0000-000000000002', '32000000-0000-0000-0000-000000000001', '204', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f2', now()),
  ('50000000-0000-0000-0000-000000000003', '32000000-0000-0000-0000-000000000002', '101', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f3', now());
insert into public.assessments (fitting_id, recommended, rate_card_id, price_recommended, price_replace_eurobrass, price_market_replacement) values
  ('50000000-0000-0000-0000-000000000001', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000),
  ('50000000-0000-0000-0000-000000000003', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000);

insert into public.fitting_photos (fitting_id, slot, storage_path, sha256, bytes, width, height, captured_at)
select f.id, s.slot, 'surveys/t29/' || f.id || '/' || s.slot, encode(extensions.digest(f.id::text || s.slot, 'sha256'), 'hex'), 1000, 800, 600, now()
from public.fittings f cross join (values ('front'), ('side'), ('top'), ('close_up')) s(slot)
where f.survey_id in ('32000000-0000-0000-0000-000000000001', '32000000-0000-0000-0000-000000000002');
update public.settings set value = '{"text":"Test terms","version":"t1","mechanical_days":365,"finish_days":730}' where key = 'warranty_terms';
insert into public.settings (key, value) values ('warranty_terms', '{"text":"Test terms","version":"t1","mechanical_days":365,"finish_days":730}') on conflict (key) do nothing;
update public.settings set value = 'true' where key = 'survey_approval_required';

create temp table t (k text primary key, v uuid) on commit drop;
grant all on t to authenticated;
create function pg_temp.state(p int) returns text language sql as $$
  select approval_status from public.surveys where id = ('32000000-0000-0000-0000-00000000000' || p)::uuid $$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b1","user_role":"surveyor"}';
select public.submit_survey('32000000-0000-0000-0000-000000000001');
select is(pg_temp.state(1), 'pending', 'submitting makes the survey pending');
reset role;
select is((select count(*)::int from public.team_notifications where rule_code = 'TN23' and entity_id = '32000000-0000-0000-0000-000000000001'
           and user_id = '00000000-0000-0000-0000-0000000000a1'), 1, 'the admin is told there is a survey to approve');
set local role authenticated;
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', true) $$, '42501', null, 'a surveyor cannot approve');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","user_role":"super_admin"}';
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', true) $$, '23514', null,
  'a fitting without a recommendation stops the approval');
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', false, '  ') $$, '23514', null, 'sending back needs a note');
select lives_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', false, 'Room 204: recommendation missing') $$, 'sent back with a note');
select is((select status::text || '/' || approval_status || '/' || approval_note from public.surveys where id = '32000000-0000-0000-0000-000000000001'),
  'in_progress/sent_back/Room 204: recommendation missing', 'the survey is open again for its surveyor');
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', true) $$, '22023', null, 'an open survey cannot be approved');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b1","user_role":"surveyor"}';
select is((select count(*)::int from public.team_notifications where rule_code = 'TN24' and user_id = (select auth.uid())), 1, 'the surveyor is told');
select public.upsert_assessment('{"fitting_id":"50000000-0000-0000-0000-000000000002","recommended":"restore_finish"}');
select public.submit_survey('32000000-0000-0000-0000-000000000001');
select is((select approval_status || coalesce(approval_note, '') from public.surveys where id = '32000000-0000-0000-0000-000000000001'),
  'pending', 'resubmitting is pending again, without the old note');

insert into t values ('q', public.create_quote_from_survey('32000000-0000-0000-0000-000000000001'));
select is((select subtotal from public.quotations where id = (select v from t where k = 'q')), 3000.00, 'a draft can be prepared before approval');
select throws_ok($$ select public.freeze_quote_for_issue((select v from t where k = 'q')) $$, '22023',
  'The survey behind this quote is waiting for approval (BR-S12)', 'but it cannot be issued');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","user_role":"super_admin"}';
select public.decide_survey('32000000-0000-0000-0000-000000000001', true);
select is(pg_temp.state(1), 'approved', 'approved');
select is((select approval_by from public.surveys where id = '32000000-0000-0000-0000-000000000001'),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'who approved is recorded');
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', true) $$, '22023', null, 'approving twice is refused');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b1","user_role":"surveyor"}';
select public.upsert_assessment('{"fitting_id":"50000000-0000-0000-0000-000000000002","recommended":"restore_finish"}');
select is(pg_temp.state(1), 'approved', 'the same assessment sent twice keeps the approval');
select lives_ok($$ select public.freeze_quote_for_issue((select v from t where k = 'q')) $$, 'an approved survey lets the quote be issued');
select public.upsert_assessment('{"fitting_id":"50000000-0000-0000-0000-000000000002","recommended":"replace_eurobrass"}');
select is(pg_temp.state(1), 'pending', 'a changed recommendation needs approval again');
select throws_ok($$ select public.mark_quote_sent((select v from t where k = 'q'), 'x.pdf', repeat('a', 64)) $$, '22023', null,
  'a quote frozen before the change cannot be sent');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","user_role":"super_admin"}';
select public.decide_survey('32000000-0000-0000-0000-000000000001', true);
select is((select subtotal from public.quotations where id = (select v from t where k = 'q')), 7500.00, 'approval rebuilds the draft at the approved prices');
select is((select count(*)::int from public.quotation_lines where quotation_id = (select v from t where k = 'q')), 2, 'without duplicating lines');
select public.freeze_quote_for_issue((select v from t where k = 'q'));
select lives_ok($$ select public.mark_quote_sent((select v from t where k = 'q'), 'x.pdf', repeat('a', 64)) $$, 'the approved quote is sent');
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000001', false, 'Too late') $$, '22023', null,
  'a survey whose quote was sent cannot go back');
select public.upsert_assessment('{"fitting_id":"50000000-0000-0000-0000-000000000002","recommended":"restore_finish"}');
select is((select subtotal from public.quotations where id = (select v from t where k = 'q')), 7500.00, 'the sent quote never changes');

-- the setting off: no gate
reset role;
update public.settings set value = 'false' where key = 'survey_approval_required';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000b1","user_role":"surveyor"}';
select public.submit_survey('32000000-0000-0000-0000-000000000002');
select is(pg_temp.state(2), 'approved', 'with approval switched off a submitted survey needs none');
insert into t values ('q2', public.create_quote_from_survey('32000000-0000-0000-0000-000000000002'));
select lives_ok($$ select public.freeze_quote_for_issue((select v from t where k = 'q2')) $$, 'and its quote can be issued');

-- a self-assessment is not gated
reset role;
update public.settings set value = 'true' where key = 'survey_approval_required';
update public.surveys set approval_status = null, mode = 'self' where id = '32000000-0000-0000-0000-000000000002';
set local role authenticated;
select lives_ok($$ select public.freeze_quote_for_issue((select v from t where k = 'q2')) $$, 'a self-assessment keeps its own review');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-0000000000a1","user_role":"super_admin"}';
select throws_ok($$ select public.decide_survey('32000000-0000-0000-0000-000000000002', true) $$, 'P0002', null, 'and is not in this queue');
select ok(not has_function_privilege('authenticated', 'public.fill_quote_lines(uuid)', 'execute'), 'quote lines cannot be refilled from a client');

select * from finish();
rollback;
