-- CR-002 phase 2 · BR-F1, F2, F3, F5: Basic and Full service quotations, areas and contractors.
begin;
create extension if not exists pgtap with schema extensions;
select plan(47);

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
   '00000000-0000-0000-0000-0000000000b1', now() - interval '2 days', now() - interval '2 days' + interval '2 hours', 'submitted', now()),
  ('32000000-0000-0000-0000-000000000002', null, '31000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-0000000000b1', now() - interval '3 days', now() - interval '3 days' + interval '2 hours', 'submitted', now());
update public.leads set status = 'survey_booked' where id = '20000000-0000-0000-0000-000000000001';
update public.leads set status = 'surveyed'      where id = '20000000-0000-0000-0000-000000000001';
insert into public.fittings (id, survey_id, unit_label, fitting_type_id, current_finish_id, idem_key, captured_at) values
  ('50000000-0000-0000-0000-000000000001', '32000000-0000-0000-0000-000000000001', '204', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f1', now()),
  ('50000000-0000-0000-0000-000000000002', '32000000-0000-0000-0000-000000000001', '204', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f2', now()),
  ('50000000-0000-0000-0000-000000000003', '32000000-0000-0000-0000-000000000002', '101', '40000000-0000-0000-0000-000000000001', '41000000-0000-0000-0000-000000000001', 'q-f3', now());
insert into public.assessments (fitting_id, recommended, rate_card_id, price_recommended, price_replace_eurobrass, price_market_replacement) values
  ('50000000-0000-0000-0000-000000000001', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000),
  ('50000000-0000-0000-0000-000000000003', 'restore_finish', '42000000-0000-0000-0000-000000000001', 1500, 6000, 9000);

select public.expire_quotes();   -- whatever is already overdue on this database, so the sweep below counts only ours

create temp table t (k text primary key, v uuid) on commit drop;
grant all on t to authenticated;

insert into public.assessments (fitting_id, recommended, rate_card_id, price_recommended, price_replace_eurobrass, price_market_replacement)
values ('50000000-0000-0000-0000-000000000002', 'no_action', '42000000-0000-0000-0000-000000000001', 0, 6000, 9000);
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

-- ── Contractors (BR-F5) ────────────────────────────────────────────────────
select pg_temp.as_user('b1', 'surveyor');
select throws_ok($$ select public.save_contractor('{"name":"Ramesh","phone":"+919811100001","city_ids":["10000000-0000-0000-0000-0000000000d1"]}') $$,
  '42501', null, 'a surveyor cannot add a contractor');
select pg_temp.as_user('a1', 'super_admin');
select throws_ok($$ select public.save_contractor('{"name":"Ramesh","phone":"+919811100001","city_ids":[]}') $$,
  '23514', null, 'a contractor covers at least one city');
insert into t values ('k', public.save_contractor('{"name":"Ramesh","phone":"+919811100001","trade":"Plumber","default_payout":"900","city_ids":["10000000-0000-0000-0000-0000000000d1","10000000-0000-0000-0000-0000000000d2"]}'));
select is((select count(*)::int from public.contractor_cities where contractor_id = pg_temp.q('k')), 2, 'a contractor can cover two cities');
select is(public.save_contractor(jsonb_build_object('id', pg_temp.q('k'), 'name', 'Ramesh Kumar', 'phone', '+919811100001', 'default_payout', '950', 'city_ids', jsonb_build_array('10000000-0000-0000-0000-0000000000d1'))),
  pg_temp.q('k'), 'editing keeps the same record');
select is((select array_agg(city_id) from public.contractor_cities where contractor_id = pg_temp.q('k')),
  array['10000000-0000-0000-0000-0000000000d1']::uuid[], 'editing replaces the cities');
select pg_temp.as_user('b1', 'surveyor');
select is_empty($$ select 1 from public.contractors $$, 'BR-F5: a surveyor sees no contractors, so no payouts');
select pg_temp.as_user('c1', 'cc_exec');
select is_empty($$ select 1 from public.contractors $$, 'BR-F5: nor does a care executive');
select pg_temp.as_user('f1', 'customer');
select is_empty($$ select 1 from public.contractors $$, 'BR-F5: nor does a customer');
select is_empty($$ select 1 from public.installation_prices $$, 'a customer cannot read installation prices');

-- ── A quotation is Basic unless the area is open (BR-F2) ───────────────────
select pg_temp.as_user('b1', 'surveyor');
insert into t values ('q', public.create_quote_from_survey('32000000-0000-0000-0000-000000000001'));
select is((select service_package from public.quotations where id = pg_temp.q('q')), 'basic', 'BR-F1: a new quotation is Basic');
select is(pg_temp.money('q'), array[1500.00, 1770.00, 7230.00, null]::numeric[], 'a Basic quotation totals what it did before');
select is(public.quote_full_service_gap(pg_temp.q('q')), 'city_closed', 'every city starts closed');
select throws_ok($$ select public.set_quote_package(pg_temp.q('q'), 'full') $$, '22023', null, 'BR-F2: Full service is refused in a closed city');

update public.cities set full_service_enabled = true where id = '10000000-0000-0000-0000-0000000000d1';
select is((select full_service_enabled from public.cities where id = '10000000-0000-0000-0000-0000000000d1'), false, 'a surveyor cannot open a city');
select pg_temp.as_user('a1', 'super_admin');
update public.cities set full_service_enabled = true where id in ('10000000-0000-0000-0000-0000000000d1', '10000000-0000-0000-0000-0000000000d2');
select is(public.quote_full_service_gap(pg_temp.q('q')), 'no_price', 'BR-F3: the quote''s rate card has no installation price yet');
select throws_like($$ select public.set_quote_package(pg_temp.q('q'), 'full') $$, '%no installation price for: Basin mixer%', 'BR-F3: … and staff are told which fitting');
select is(pg_temp.lines('q'), 'work:1500.00', '… and the quotation is left as it was');
select throws_ok($$ insert into public.installation_prices (rate_card_id, fitting_type_id, price) values ('42000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 2000) $$,
  '42501', null, 'BR-A3: an activated rate card takes no new installation prices');

-- a price on this card, as if it had been there when it was activated
reset role;
alter table public.installation_prices disable trigger trg_installation_prices_frozen;
insert into public.installation_prices (rate_card_id, fitting_type_id, price, gst_rate, hsn_sac)
values ('42000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 2000, 18, '998731');
alter table public.installation_prices enable trigger trg_installation_prices_frozen;
set local role authenticated;

select ok('10000000-0000-0000-0000-0000000000d1' = any (public.full_service_city_ids()) and not '10000000-0000-0000-0000-0000000000d2' = any (public.full_service_city_ids()),
  'BR-F2: only the city with an active contractor is open');
select is((select array[active_contractors, won_customers] from public.area_service_overview() where city_id = '10000000-0000-0000-0000-0000000000d1'), array[1, 0], 'the area screen counts contractors and won customers');

-- ── Full service (BR-F1, F3) ───────────────────────────────────────────────
select pg_temp.as_user('b1', 'surveyor');
select throws_ok($$ select * from public.area_service_overview() $$, '42501', null, 'the area screen is the Super Admin''s');
select lives_ok($$ select public.set_quote_package(pg_temp.q('q'), 'full') $$, 'BR-F2: Full service is accepted in an open city');
select is(pg_temp.lines('q'), 'work:1500.00 installation:2000.00', 'one installation line per fitting worked on; "no action" gets none');
select is((select array[gst_rate::text, hsn_sac] from public.quotation_lines where quotation_id = pg_temp.q('q') and kind = 'installation'), array['18.00', '998731'], 'BR-F3: with its own GST rate and SAC');
select is(pg_temp.money('q'), array[3500.00, 4130.00, 4870.00, 1770.00]::numeric[], 'You save counts the installation, and Basic is shown beside it');
select public.set_quote_discount(pg_temp.q('q'), 3);
create temp table full_total on commit drop as select total from public.quotations where id = pg_temp.q('q');
select public.set_quote_package(pg_temp.q('q'), 'basic');
select is(pg_temp.lines('q'), 'work:1500.00', 'back to Basic removes the installation line');
select is((select other_package_total from public.quotations where id = pg_temp.q('q')), (select total from full_total), 'the other total is exactly what switching gives, discount included');
select throws_ok($$ select public.set_quote_package(pg_temp.q('q'), 'gold') $$, '22023', null, 'there are two packages');
select pg_temp.as_user('b2', 'surveyor');
select throws_ok($$ select public.set_quote_package(pg_temp.q('q'), 'full') $$, '42501', null, 'another surveyor cannot change it');
select pg_temp.as_user('b1', 'surveyor');
select public.set_quote_package(pg_temp.q('q'), 'full');

-- ── The area closes before issue ───────────────────────────────────────────
select pg_temp.as_user('a1', 'super_admin');
update public.contractors set is_active = false where id = pg_temp.q('k');
select throws_like($$ select public.freeze_quote_for_issue(pg_temp.q('q')) $$, '%no longer available%', 'BR-F2: checked again at issue');
update public.contractors set is_active = true where id = pg_temp.q('k');
select lives_ok($$ select public.freeze_quote_for_issue(pg_temp.q('q')) $$, 'with a contractor back it can be issued');
select public.mark_quote_sent(pg_temp.q('q'), 'quotes/x.pdf', repeat('a', 64));
select throws_ok($$ select public.set_quote_package(pg_temp.q('q'), 'basic') $$, '22023', null, 'BR-F1: a sent quotation keeps its package');
update public.cities set full_service_enabled = false where id = '10000000-0000-0000-0000-0000000000d1';
select is((select array[service_package, status::text, total::text] from public.quotations where id = pg_temp.q('q')), array['full', 'sent', '4006.10'], 'closing the city does not touch a sent quotation');
update public.cities set full_service_enabled = true where id = '10000000-0000-0000-0000-0000000000d1';

-- ── The customer asks for the other package ────────────────────────────────
select throws_ok($$ select public.request_other_package(pg_temp.q('q')) $$, 'P0002', null, 'only the customer asks');
select pg_temp.as_user('f1', 'customer');
select is(public.request_other_package(pg_temp.q('q')), 'basic', 'the customer of a Full service quotation asks for Basic');
select is(public.request_other_package(pg_temp.q('q')), 'basic', 'asking twice is harmless');
select is((select count(*)::int from public.quote_package_requests), 1, '… and recorded once, where the customer can see it');
reset role;
select is((select count(*)::int from public.team_notifications where rule_code = 'TN25' and entity_id = pg_temp.q('q') and user_id in ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1')), 2, 'TN25 reaches the Super Admin and the surveyor');
set local role authenticated;

-- ── New version keeps package and prices ───────────────────────────────────
reset role;
update public.assessments set price_recommended = 1700 where fitting_id = '50000000-0000-0000-0000-000000000001';
set local role authenticated;
select pg_temp.as_user('b1', 'surveyor');
insert into t values ('q2', public.create_quote_version(pg_temp.q('q')));
select is(pg_temp.lines('q2'), 'work:1500.00 installation:2000.00', 'a new version carries both kinds of line at the sent prices');
select public.set_quote_package(pg_temp.q('q2'), 'basic');
select is(pg_temp.lines('q2'), 'work:1500.00', '… and changing its package leaves the restoration price alone');

-- ── Inter-state, and the counts ────────────────────────────────────────────
select pg_temp.as_user('a1', 'super_admin');
select public.save_contractor(jsonb_build_object('id', pg_temp.q('k'), 'name', 'Ramesh Kumar', 'phone', '+919811100001', 'city_ids', jsonb_build_array('10000000-0000-0000-0000-0000000000d1', '10000000-0000-0000-0000-0000000000d2')));
insert into t values ('g', public.create_quote_from_survey('32000000-0000-0000-0000-000000000002'));
select is(pg_temp.money('g'), array[1500.00, 1770.00, 7230.00, 4130.00]::numeric[], 'inter-state: Basic shows the Full service total with IGST');
select public.set_quote_package(pg_temp.q('g'), 'full');
select is((select array[igst, cgst, total] from public.quotations where id = pg_temp.q('g')), array[630.00, 0, 4130.00]::numeric[], '… and switching gives that total');
select public.freeze_quote_for_issue(pg_temp.q('g'));
select public.mark_quote_sent(pg_temp.q('g'), 'quotes/g.pdf', repeat('b', 64));
reset role;
update public.quotations set status = 'approved' where id = pg_temp.q('g');
set local role authenticated;
select is((select fittings_ordered from public.v_account_summary where customer_id = '30000000-0000-0000-0000-000000000002'), 1, 'an installation line is not another fitting');

-- ── Rate card versions ─────────────────────────────────────────────────────
insert into t values ('card', public.new_rate_card_version(current_date, '42000000-0000-0000-0000-000000000001', 'x'));
select is((select array[price, gst_rate] from public.installation_prices where rate_card_id = pg_temp.q('card')), array[2000.00, 18.00]::numeric[], 'a new version copies the installation prices');
select lives_ok($$ update public.installation_prices set price = 2200 where rate_card_id = pg_temp.q('card') $$, '… which are editable until it is activated');
select public.activate_rate_card(pg_temp.q('card'));
select throws_ok($$ update public.installation_prices set price = 1 where rate_card_id = pg_temp.q('card') $$, '42501', null, 'BR-A3: … and frozen after');
select pg_temp.as_user('b1', 'surveyor');
select is((select array_agg(price) from public.installation_prices), array[2200.00]::numeric[], 'a surveyor reads the active card''s installation prices only');

select * from finish();
rollback;
