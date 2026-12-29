-- CR-002 phase 4 · new-installation enquiries, sector enquiries, blog · D37.
begin;
create extension if not exists pgtap with schema extensions;
select plan(32);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000ba1', 'admin.web@test.local'),
  ('00000000-0000-0000-0000-000000000bc1', 'exec.web@test.local'),
  ('00000000-0000-0000-0000-000000000bd1', 'cust.web@test.local');
insert into public.profiles (id, full_name) values ('00000000-0000-0000-0000-000000000ba1', 'Admin'), ('00000000-0000-0000-0000-000000000bc1', 'Exec');
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-000000000ba1', 'super_admin'), ('00000000-0000-0000-0000-000000000bc1', 'cc_exec');

-- ── enquiries (BR-L9) ────────────────────────────────────────────────────────
set local request.jwt.claims = '{"role":"service_role"}';
create temp table n on commit drop as select
  public.ingest_lead('{"source":"website","phone":"+919700000801","customer_type":"hotel","property_name":"New A","raw_payload":{"form":"website_enquiry","interest":"new_installation"}}') as only_new,
  public.ingest_lead('{"source":"website","phone":"+919700000802","customer_type":"hotel","property_name":"Restore B","raw_payload":{"form":"website_enquiry"}}') as restore,
  public.ingest_lead('{"source":"call","phone":"+919700000803","customer_type":"hotel"}') as no_payload;
grant select on n to authenticated;
select is((select public.interest(l) from public.leads l where l.phone = '+919700000801'), 'new_installation', 'a new-installation enquiry is told apart');
select is((select public.interest(l) from public.leads l where l.phone = '+919700000802'), 'restoration', 'an ordinary enquiry is restoration');
select is((select public.interest(l) from public.leads l where l.phone = '+919700000803'), 'restoration', '…also with no form data at all');
select is(public.ingest_lead('{"source":"website","phone":"+919700000802","raw_payload":{"interest":"new_installation"}}') ->> 'lead_id',
  (select restore ->> 'lead_id' from n), 'BR-L1: the same number joins its open lead');
select is((select public.interest(l) from public.leads l where l.phone = '+919700000802'), 'both', '…which now also asks about new installation');
select is((select s.code from public.leads l join public.lead_sources s on s.id = l.source_id where l.phone = '+919700000802'), 'website', '…and keeps its source (BR-L2)');
select is(public.ingest_lead('{"source":"website","phone":"+919700000801","raw_payload":{"form":"website_enquiry"}}') ->> 'created', 'false', 'the other way round also joins');
select is((select public.interest(l) from public.leads l where l.phone = '+919700000801'), 'both', '…and shows both');
select throws_ok($$ update public.lead_touches set new_installation = false $$, '428C9', null, 'the tag cannot be edited');

-- ── sector pages ─────────────────────────────────────────────────────────────
select public.ingest_lead('{"source":"website","phone":"+919700000804","customer_type":"other","property_name":"City Hospital","raw_payload":{"segment":"hospital"}}');
select public.ingest_lead('{"source":"website","phone":"+919700000805","customer_type":"other","raw_payload":{"segment":"home"}}');
select public.ingest_lead('{"source":"website","phone":"+919700000806","customer_type":"other","raw_payload":{"segment":"made_up"}}');
select is((select s.code from public.leads l join public.segments s on s.id = l.segment_id where l.phone = '+919700000804'), 'hospital', 'a hospital enquiry carries its segment');
select is((select s.code from public.leads l join public.segments s on s.id = l.segment_id where l.phone = '+919700000805'), 'other', 'a homeowner segment is not accepted from a form (BR-B3)');
select is((select s.code from public.leads l join public.segments s on s.id = l.segment_id where l.phone = '+919700000806'), 'other', 'an unknown segment is ignored');
select is((select s.code from public.leads l join public.segments s on s.id = l.segment_id where l.phone = '+919700000802'), 'hotel', 'a hotel enquiry is as before');

-- RLS still decides who sees a lead through interest()
update public.leads set assigned_to = '00000000-0000-0000-0000-000000000bc1' where phone = '+919700000801';
update public.leads set assigned_to = '00000000-0000-0000-0000-000000000ba1' where phone = '+919700000802';
set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000bc1","user_role":"cc_exec"}';
select is((select string_agg(l.phone || ':' || public.interest(l), ',') from public.leads l where l.phone in ('+919700000801', '+919700000802')),
  '+919700000801:both', 'an executive filters only their own leads');

-- ── blog ─────────────────────────────────────────────────────────────────────
select throws_ok($$ select public.save_blog_post('{"slug":"x-article","title":"An article"}') $$, '42501', null, 'a care executive cannot write the blog');

set local request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000ba1","user_role":"super_admin"}';
create temp table a on commit drop as select public.save_blog_post('{"slug":"why-taps-drip","title":"Why taps drip"}') as id;
select is((select row(status, published_at)::text from public.blog_posts where id = (select id from a)), '(draft,)', 'a new article is a draft');
select throws_ok($$ insert into public.blog_posts (slug, title) values ('direct', 'Direct write') $$, '42501', null, 'nobody writes the table directly');
select throws_like($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'why-taps-drip', 'title', 'Why taps drip', 'publish', true, 'claims_ok', true)) $$,
  '%summary and the article%', 'an empty article cannot be published');
select throws_like($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'why-taps-drip', 'title', 'Why taps drip', 'excerpt', 'S', 'body', 'B', 'publish', true)) $$,
  '%sources and permissions%', 'BR-W1: publishing needs the sources confirmed');
select throws_like($$ select public.save_blog_post('{"slug":"Bad Slug","title":"Bad address"}') $$, '%small letters%', 'the address is checked');
select throws_like($$ select public.save_blog_post('{"slug":"why-taps-drip","title":"Second article"}') $$, '%already uses%', 'two articles cannot share an address');
select throws_like($$ select public.save_blog_post('{"slug":"cover","title":"With a cover","cover_path":"blog/a-1.jpg"}') $$, '%Describe the cover%', 'a cover needs a description');
select throws_ok($$ select public.save_blog_post('{"slug":"cover","title":"With a cover","cover_path":"surveys/a.jpg","cover_alt":"x"}') $$, '23514', null, 'a cover comes from the blog folder only');
select lives_ok($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'why-taps-leak', 'title', 'Why taps leak', 'excerpt', 'S', 'body', 'B', 'publish', true, 'claims_ok', true)) $$,
  'a draft can change its address and be published');
create temp table was on commit drop as select published_at, claims_confirmed_by from public.blog_posts where id = (select id from a);
select is((select row(published_at is not null, claims_confirmed_by)::text from was), '(t,00000000-0000-0000-0000-000000000ba1)', '…with who confirmed the sources');
select throws_like($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'moved', 'title', 'Why taps leak', 'excerpt', 'S', 'body', 'B', 'publish', true, 'claims_ok', true)) $$,
  '%fixed once%', 'BR-W2: a published address does not move');
select throws_like($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'why-taps-leak', 'title', 'Why taps leak', 'excerpt', 'S', 'body', 'New claim', 'publish', true)) $$,
  '%sources and permissions%', 'editing a live article asks again');
select throws_like($$ select public.delete_blog_post((select id from a)) $$, '%Take it off%', 'a public article is not deleted');
select lives_ok($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'why-taps-leak', 'title', 'Why taps leak', 'excerpt', 'S', 'body', 'B')) $$, 'it can be taken off the website');
select throws_like($$ select public.save_blog_post(jsonb_build_object('id', (select id from a), 'slug', 'moved', 'title', 'Why taps leak')) $$, '%fixed once%', '…and its address is still kept');
select lives_ok($$ select public.delete_blog_post(public.save_blog_post('{"slug":"scrap","title":"Scrap this"}')) $$, 'a draft that was never public can be deleted');

set local request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000bd1","user_role":"customer"}';
select is((select count(*)::int from public.blog_posts), 0, 'customers read the blog on the website, not in the table');

select * from finish();
rollback;
