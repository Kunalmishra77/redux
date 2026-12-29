-- CR-002 phase 4 (E31, D37) — new-installation enquiries, sector enquiries and the blog.
--   * lead_touches.new_installation : the tag sits on the enquiry, not on the lead's source (CR-002 §4.6)
--   * interest(leads)               : what a lead has asked for, over all its enquiries (BR-L9)
--   * a public form may name the business segment it was written for
--   * blog_posts                    : written only through save_blog_post() (BR-W1, W2)

-- ---------------------------------------------------------------------------
-- New installation (BR-L9). Generated from the payload, so ingest_lead() and BR-L1 stay as they are.
-- ---------------------------------------------------------------------------
alter table public.lead_touches add column new_installation boolean not null
  generated always as (coalesce(payload ->> 'interest', '') = 'new_installation') stored;
create index lead_touches_new_installation_idx on public.lead_touches (lead_id) where new_installation;

-- A computed column for PostgREST: select it, filter on it. Runs as the caller, so RLS still decides.
create or replace function public.interest(l public.leads) returns text
language sql stable set search_path = '' as $$
  select case when bool_and(t.new_installation) then 'new_installation'
              when bool_or(t.new_installation) then 'both'
              else 'restoration' end
  from public.lead_touches t where t.lead_id = l.id
$$;
revoke execute on function public.interest(public.leads) from public, anon;
grant execute on function public.interest(public.leads) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- The hospital and institution pages say who is asking. Runs before trg_leads_link_account (triggers
-- fire in name order), which otherwise takes the segment from customer_type.
-- ---------------------------------------------------------------------------
create or replace function public.leads_form_segment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.segment_id is null and new.raw_payload ->> 'segment' is not null then
    select id into new.segment_id from public.segments
    where code = new.raw_payload ->> 'segment' and is_active and not is_b2c;
  end if;
  return new;
end $$;
create trigger trg_leads_form_segment before insert on public.leads
  for each row execute function public.leads_form_segment();

-- ---------------------------------------------------------------------------
-- Blog. The public site reads published rows on the server (lib/data/blog.ts), like the catalog.
-- ---------------------------------------------------------------------------
create table public.blog_posts (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 90),
  title               text not null check (length(title) between 5 and 120),
  excerpt             text not null default '' check (length(excerpt) <= 300),
  body                text not null default '' check (length(body) <= 60000),        -- Markdown, never HTML
  cover_path          text check (cover_path ~ '^blog/[a-z0-9-]+\.(jpg|png|webp)$'), -- brand bucket
  cover_alt           text,
  meta_title          text check (length(meta_title) <= 70),
  meta_description    text check (length(meta_description) <= 170),
  status              text not null default 'draft' check (status in ('draft', 'published')),
  published_at        timestamptz,                                                   -- first publication; never moves
  claims_confirmed_by uuid references public.profiles(id),
  claims_confirmed_at timestamptz,
  created_by          uuid references public.profiles(id),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint blog_cover_needs_alt check (cover_path is null or length(trim(coalesce(cover_alt, ''))) > 0),
  constraint blog_ready_to_publish check (status = 'draft' or (published_at is not null and claims_confirmed_at is not null
    and length(trim(excerpt)) > 0 and length(trim(body)) > 0))
);
create index blog_posts_published_idx on public.blog_posts (published_at desc) where status = 'published';
create trigger trg_blog_posts_updated before update on public.blog_posts
  for each row execute function public.set_updated_at();
create trigger trg_audit_blog_posts after insert or update or delete on public.blog_posts
  for each row execute function public.write_audit();

alter table public.blog_posts enable row level security;
-- No insert, update or delete policy: writing goes through the two functions below.
create policy blog_posts_read on public.blog_posts for select to authenticated
  using ((select public.current_role_is('super_admin')));

-- p: {id?, slug, title, excerpt, body, cover_path, cover_alt, meta_title, meta_description, publish, claims_ok}
create or replace function public.save_blog_post(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id      uuid := nullif(p ->> 'id', '')::uuid;
  v_publish boolean := coalesce((p ->> 'publish')::boolean, false);
  v_slug    text := trim(coalesce(p ->> 'slug', ''));
  v_title   text := trim(coalesce(p ->> 'title', ''));
  v_excerpt text := trim(coalesce(p ->> 'excerpt', ''));
  v_body    text := trim(coalesce(p ->> 'body', ''));
  v_cover   text := nullif(p ->> 'cover_path', '');
  v_alt     text := nullif(trim(coalesce(p ->> 'cover_alt', '')), '');
  b         public.blog_posts%rowtype;
begin
  if not public.current_role_is('super_admin') then
    raise exception 'Only the Super Admin writes the blog' using errcode = '42501';
  end if;
  if length(v_title) not between 5 and 120 then raise exception 'Give the article a title of 5 to 120 characters (BR-W1)' using errcode = '23514'; end if;
  if v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(v_slug) > 90 then
    raise exception 'The page address may use small letters, digits and single dashes (BR-W2)' using errcode = '23514';
  end if;
  if v_cover is not null and v_alt is null then raise exception 'Describe the cover picture, for people who cannot see it (BR-W1)' using errcode = '23514'; end if;
  if v_publish then
    if v_excerpt = '' or v_body = '' then raise exception 'Write the summary and the article before publishing (BR-W1)' using errcode = '23514'; end if;
    -- asked on every save of a live article, because the text may have changed
    if not coalesce((p ->> 'claims_ok')::boolean, false) then
      raise exception 'Confirm the sources and permissions before publishing (BR-W1)' using errcode = '23514';
    end if;
  end if;
  if exists (select 1 from public.blog_posts where slug = v_slug and id is distinct from v_id) then
    raise exception 'Another article already uses this page address (BR-W2)' using errcode = '23505';
  end if;

  if v_id is null then
    insert into public.blog_posts (slug, title, excerpt, body, cover_path, cover_alt, meta_title, meta_description, created_by)
    values (v_slug, v_title, v_excerpt, v_body, v_cover, v_alt, nullif(trim(p ->> 'meta_title'), ''), nullif(trim(p ->> 'meta_description'), ''), (select auth.uid()))
    returning * into b;
  else
    select * into b from public.blog_posts where id = v_id for update;
    if not found then raise exception 'Article not found' using errcode = 'P0002'; end if;
    if b.published_at is not null and b.slug <> v_slug then
      raise exception 'The page address is fixed once an article has been published (BR-W2)' using errcode = '23514';
    end if;
  end if;

  update public.blog_posts set
    slug = v_slug, title = v_title, excerpt = v_excerpt, body = v_body, cover_path = v_cover, cover_alt = v_alt,
    meta_title = nullif(trim(p ->> 'meta_title'), ''), meta_description = nullif(trim(p ->> 'meta_description'), ''),
    status = case when v_publish then 'published' else 'draft' end,
    published_at = case when v_publish then coalesce(published_at, now()) else published_at end,
    claims_confirmed_by = case when v_publish then (select auth.uid()) else claims_confirmed_by end,
    claims_confirmed_at = case when v_publish then now() else claims_confirmed_at end
  where id = b.id;
  return b.id;
end $$;
revoke execute on function public.save_blog_post(jsonb) from public, anon;
grant execute on function public.save_blog_post(jsonb) to authenticated;

-- A draft can be thrown away. An article that was public is taken off the site instead.
create or replace function public.delete_blog_post(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_published timestamptz;
begin
  if not public.current_role_is('super_admin') then
    raise exception 'Only the Super Admin writes the blog' using errcode = '42501';
  end if;
  select published_at into v_published from public.blog_posts where id = p_id for update;
  if not found then raise exception 'Article not found' using errcode = 'P0002'; end if;
  if v_published is not null then
    raise exception 'This article has been public. Take it off the website instead of deleting it (BR-W2)' using errcode = '23514';
  end if;
  delete from public.blog_posts where id = p_id;
end $$;
revoke execute on function public.delete_blog_post(uuid) from public, anon;
grant execute on function public.delete_blog_post(uuid) to authenticated;
