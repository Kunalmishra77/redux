-- CR-002 phase 6 · BR-F6: an area's dealer as Authorised Service Partner.
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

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

select pg_temp.as_user('a1', 'super_admin');
create function pg_temp.today() returns date language sql as $$ select (now() at time zone 'Asia/Kolkata')::date $$;
select throws_like($$ select public.authorise_partner(pg_temp.q('k'), pg_temp.today()) $$, '%signed agreement%', 'BR-F6: no partner without an agreement');
update public.contractors set document_path = 'contractors/test.pdf' where id in (pg_temp.q('k'), pg_temp.q('k2'));
select throws_like($$ select public.authorise_partner(pg_temp.q('k2'), pg_temp.today()) $$, '%usual payout%', 'BR-F6: nor without an agreed payout');
select throws_like($$ select public.authorise_partner(pg_temp.q('k'), pg_temp.today() + 1) $$, '%day the agreement%', 'not from a future day');
select throws_like($$ select public.authorise_partner(pg_temp.q('k'), pg_temp.today(), '00000000-0000-0000-0000-0000000000c1') $$, '%active surveyor%', 'the login must be a surveyor');
select throws_like($$ update public.contractors set partner_since = pg_temp.today() where id = pg_temp.q('k') $$, '%partner form%', 'a plain update cannot make a partner');
select is(public.partner_surveyor_ids('10000000-0000-0000-0000-0000000000d1') @> '{00000000-0000-0000-0000-0000000000b2}', false, 'nobody is a partner yet');
select pg_temp.as_user('c1', 'cc_exec');
select throws_ok($$ select public.authorise_partner(pg_temp.q('k'), pg_temp.today()) $$, '42501', null, 'an executive does not authorise partners');
select throws_ok($$ select * from public.partner_overview() $$, '42501', null, 'nor see what they earn');
select pg_temp.as_user('a1', 'super_admin');
select lives_ok($$ select public.authorise_partner(pg_temp.q('k'), pg_temp.today(), '00000000-0000-0000-0000-0000000000b2') $$, 'the Super Admin authorises a partner with a login');
update public.contractors set default_payout = 500 where id = pg_temp.q('k2');
select throws_like($$ select public.authorise_partner(pg_temp.q('k2'), pg_temp.today(), '00000000-0000-0000-0000-0000000000b2') $$, '%another partner%', 'one login, one partner');
select pg_temp.as_user('c1', 'cc_exec');
select ok(public.partner_surveyor_ids('10000000-0000-0000-0000-0000000000d1') @> '{00000000-0000-0000-0000-0000000000b2}', 'whoever books a survey can see which surveyor is a partner');
select is(public.partner_surveyor_ids('10000000-0000-0000-0000-0000000000d2'), '{}'::uuid[], 'BR-F6: only in the cities the partner covers');
select is((select count(*)::int from public.contractors), 0, 'BR-F5: but not the partner''s record');
select pg_temp.as_user('f1', 'customer');
select is(public.partner_surveyor_ids('10000000-0000-0000-0000-0000000000d1'), '{}'::uuid[], 'a customer sees nothing');
select pg_temp.as_user('a1', 'super_admin');
insert into t values ('v', pg_temp.visit('dismantle', 'k', '{u204,u205}', 0, '1200'));
select is((select array[surveys_done, visits_done] from public.partner_overview() where contractor_id = pg_temp.q('k')), array[0, 0], 'a planned visit is not counted');
select public.complete_assignment(pg_temp.q('v'));
select is((select array[visits_done, fittings_done, earned, due] from public.partner_overview() where contractor_id = pg_temp.q('k')), array[1, 2, 1200, 1200]::numeric[], 'the finished visit, its fittings and what is owed');
select public.save_payout(pg_temp.q('v'), 1200, pg_temp.today(), 'UPI-9');
select is((select due from public.partner_overview() where contractor_id = pg_temp.q('k')), 0::numeric, 'nothing is due once paid');
select lives_ok($$ select public.end_partner(pg_temp.q('k')) $$, 'the partnership can end');
select is((select is_active and partner_user_id is null from public.contractors where id = pg_temp.q('k')), true, 'they stay a contractor');
select throws_like($$ select public.end_partner(pg_temp.q('k')) $$, '%not a partner%', 'ending twice is refused');
select is((select earned from public.contractor_payouts po join lateral (select po.agreed as earned) x on true where assignment_id = pg_temp.q('v')), 1200.00, 'payouts already agreed do not change');
select * from finish();
rollback;
