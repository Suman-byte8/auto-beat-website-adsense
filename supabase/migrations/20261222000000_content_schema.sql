-- ════════════════════════════════════════════════════════════════════════════
-- AutoBeat.in content schema
--
--   categories   one row per site category (ids match src/config/taxonomy.js),
--                each with the most posts it may receive per day
--   authors      bylines (keys match authorsByKey in src/config/blogData.js)
--   posts        every article, with its sources for attribution and de-duplication
--
--   ingest_posts(posts jsonb, run_id text)
--                the single call n8n makes per run: inserts the whole batch,
--                skips duplicates, enforces daily quotas and returns a report
--
-- Access: anyone (the website build, with the publishable/anon key) can read
-- published posts, categories and authors. Only the service role (n8n, with
-- the secret/service_role key) can write, and only it may call ingest_posts.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Categories ─────────────────────────────────────────────────────────────
create table public.categories (
  id          text primary key,
  label       text not null,
  section     text check (section in ('cars', 'bikes', 'ev')),
  daily_quota smallint not null default 6 check (daily_quota between 0 and 20),
  sort_order  smallint not null default 0
);

comment on table public.categories is 'Site categories; ids must match src/config/taxonomy.js.';
comment on column public.categories.daily_quota is 'Most posts ingest_posts accepts for this category per day (India time).';

insert into public.categories (id, label, section, daily_quota, sort_order) values
  ('cars-news',     'Car News',         'cars',  6, 10),
  ('cars-reviews',  'Car Reviews',      'cars',  6, 20),
  ('cars-prices',   'Car Prices',       'cars',  6, 30),
  ('cars-compare',  'Car Comparisons',  'cars',  6, 40),
  ('motorsport',    'Motorsport',       'cars',  6, 50),
  ('bikes-news',    'Bike News',        'bikes', 6, 60),
  ('bikes-reviews', 'Bike Reviews',     'bikes', 6, 70),
  ('bikes-prices',  'Bike Prices',      'bikes', 6, 80),
  ('bikes-compare', 'Bike Comparisons', 'bikes', 6, 90),
  ('ev-cars',       'EV Cars',          'ev',    6, 100),
  ('ev-bikes',      'EV Bikes',         'ev',    6, 110),
  ('buying-guide',  'Buying Guide',     null,    6, 120),
  ('insurance',     'Insurance',        null,    6, 130),
  ('accessories',   'Accessories',      null,    6, 140),
  ('regional',      'Regional',         null,    6, 150);

-- ─── Authors ────────────────────────────────────────────────────────────────
create table public.authors (
  key        text primary key check (key ~ '^[a-z0-9-]+$'),
  name       text not null,
  role       text,
  bio        text,
  avatar_url text
);

insert into public.authors (key, name, role, avatar_url, bio) values
  ('editorial', 'AutoBeat Editorial Team', 'Automotive Journalists & Analysts',
   'https://ui-avatars.com/api/?name=AutoBeat+Editorial&background=1d4ed8&color=fff&size=128',
   'The AutoBeat.in Editorial Team is operated by Social Buzz Media, based in Malda, West Bengal, India. Our writers research automotive topics using official manufacturer specifications, government data, and industry publications. We cover cars, motorcycles, electric vehicles, insurance, and motorsport for Indian readers, with a focus on accuracy, practical advice, and transparent sourcing.'),
  ('arjun', 'Arjun Mehta', 'Senior Automotive Journalist',
   'https://ui-avatars.com/api/?name=Arjun+Mehta&background=1d4ed8&color=fff&size=128', null),
  ('priya', 'Priya Sharma', 'Two-Wheeler & EV Correspondent',
   'https://ui-avatars.com/api/?name=Priya+Sharma&background=7c3aed&color=fff&size=128', null),
  ('rahul', 'Rahul Verma', 'Automotive Finance & Insurance Analyst',
   'https://ui-avatars.com/api/?name=Rahul+Verma&background=059669&color=fff&size=128', null),
  ('sneha', 'Sneha Nair', 'EV & Technology Editor',
   'https://ui-avatars.com/api/?name=Sneha+Nair&background=dc2626&color=fff&size=128', null);

-- ─── Posts ──────────────────────────────────────────────────────────────────
create type public.post_status as enum ('draft', 'published', 'archived');

create table public.posts (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique
                     constraint posts_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title              text not null
                     constraint posts_title_length check (char_length(title) between 10 and 200),
  excerpt            text not null
                     constraint posts_excerpt_length check (char_length(excerpt) between 40 and 320),
  -- Article body as HTML (<h2>, <p>, <ul>, <ol>, <table>, <blockquote>, <a>, <strong>, <em>)
  content            text not null
                     constraint posts_content_length check (char_length(content) between 800 and 100000)
                     -- Never let active content reach the site, whatever an AI step or a source returns
                     constraint posts_content_safe check (
                       content !~* '<\s*(script|iframe|object|embed|style|form|link|meta|base)\y'
                       and content !~* '<[^>]*\son[a-z]+\s*='
                       and content !~* 'javascript\s*:'
                     ),
  category_id        text not null references public.categories (id),
  author_key         text not null default 'editorial' references public.authors (key),
  tags               text[] not null default '{}'
                     constraint posts_tags_limit check (cardinality(tags) <= 12),
  -- null = the site's common image (siteConfig.defaultPostImage)
  featured_image     text
                     constraint posts_featured_image_url check (featured_image ~ '^(/|https://)'),
  featured_image_alt text,
  featured           boolean not null default false,
  status             public.post_status not null default 'published',
  published_at       timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_at         timestamptz not null default now(),
  -- Provenance: the articles the facts came from (shown as "Sources" and used to
  -- avoid covering the same story twice), and the n8n execution that wrote the row
  source_urls        text[] not null default '{}',
  source_fingerprint text unique,
  run_id             text
);

comment on column public.posts.source_fingerprint is
  'Identifies the underlying story; a second post with the same fingerprint is skipped. Defaults to a hash of the first source URL.';

create index posts_category_published_idx on public.posts (category_id, published_at desc) where status = 'published';
create index posts_published_idx on public.posts (published_at desc) where status = 'published';
create index posts_created_idx on public.posts (created_at desc);
create index posts_tags_idx on public.posts using gin (tags);
create index posts_source_urls_idx on public.posts using gin (source_urls);

-- Keep updated_at current on every edit
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger posts_touch_updated_at
  before update on public.posts
  for each row execute function public.touch_updated_at();

-- ─── Helpers ────────────────────────────────────────────────────────────────
create function public.slugify(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from left(regexp_replace(lower(coalesce(value, '')), '[^a-z0-9]+', '-', 'g'), 100));
$$;

-- Normalised form of a source URL: no scheme, no "www.", no query/fragment, no trailing slash
create function public.normalize_url(url text)
returns text
language sql
immutable
set search_path = ''
as $$
  select rtrim(regexp_replace(regexp_replace(lower(url), '^https?://(www\.)?', ''), '[?#].*$', ''), '/');
$$;

-- ─── Batch ingest (one request per n8n run) ─────────────────────────────────
-- Call:   POST /rest/v1/rpc/ingest_posts   { "run_id": "...", "posts": [ {...}, ... ] }
-- Post fields: title, excerpt, content, category (required); slug (defaults to
-- the slugified title), author, tags, source_urls, source_fingerprint,
-- featured_image, featured_image_alt, featured, status, published_at.
-- Each post is inserted on its own: one bad post is reported, not fatal.
create function public.ingest_posts(posts jsonb, run_id text default null)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  item         jsonb;
  idx          integer := 0;
  v_slug       text;
  v_category   text;
  v_quota      integer;
  v_used       integer;
  v_sources    text[];
  v_id         uuid;
  v_message    text;
  inserted     jsonb := '[]'::jsonb;
  duplicates   jsonb := '[]'::jsonb;
  rejected     jsonb := '[]'::jsonb;
  -- "Today" is the calendar day in India
  day_start    timestamptz := date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
begin
  if jsonb_typeof(ingest_posts.posts) is distinct from 'array' then
    raise exception 'posts must be a JSON array';
  end if;
  if jsonb_array_length(ingest_posts.posts) > 200 then
    raise exception 'at most 200 posts per request';
  end if;

  for item in select value from jsonb_array_elements(ingest_posts.posts) loop
    idx := idx + 1;
    v_slug := coalesce(nullif(item ->> 'slug', ''), public.slugify(item ->> 'title'));
    v_category := item ->> 'category';
    v_id := null;

    begin
      select c.daily_quota into v_quota from public.categories c where c.id = v_category;
      if not found then
        raise exception 'unknown category "%"', v_category;
      end if;

      -- Rows inserted earlier in this same batch count towards the quota
      select count(*) into v_used
      from public.posts p
      where p.category_id = v_category and p.created_at >= day_start;

      if v_used >= v_quota then
        rejected := rejected || jsonb_build_object(
          'index', idx, 'slug', v_slug,
          'reason', format('daily quota of %s reached for %s', v_quota, v_category));
        continue;
      end if;

      v_sources := coalesce(array(select jsonb_array_elements_text(item -> 'source_urls')), '{}');

      insert into public.posts (
        slug, title, excerpt, content, category_id, author_key, tags,
        featured_image, featured_image_alt, featured, status, published_at,
        source_urls, source_fingerprint, run_id
      ) values (
        v_slug,
        item ->> 'title',
        item ->> 'excerpt',
        item ->> 'content',
        v_category,
        coalesce(nullif(item ->> 'author', ''), 'editorial'),
        coalesce(array(select jsonb_array_elements_text(item -> 'tags')), '{}'),
        nullif(item ->> 'featured_image', ''),
        nullif(item ->> 'featured_image_alt', ''),
        coalesce((item ->> 'featured')::boolean, false),
        coalesce((item ->> 'status')::public.post_status, 'published'),
        coalesce((item ->> 'published_at')::timestamptz, now()),
        v_sources,
        coalesce(
          nullif(item ->> 'source_fingerprint', ''),
          case when cardinality(v_sources) > 0 then md5(public.normalize_url(v_sources[1])) end
        ),
        ingest_posts.run_id
      )
      on conflict do nothing
      returning id into v_id;

      if v_id is null then
        duplicates := duplicates || to_jsonb(v_slug);
      else
        inserted := inserted || to_jsonb(v_slug);
      end if;
    exception when others then
      get stacked diagnostics v_message = message_text;
      rejected := rejected || jsonb_build_object('index', idx, 'slug', v_slug, 'reason', v_message);
    end;
  end loop;

  return jsonb_build_object(
    'received', jsonb_array_length(ingest_posts.posts),
    'inserted', jsonb_array_length(inserted),
    'inserted_slugs', inserted,
    'duplicates', duplicates,
    'rejected', rejected
  );
end;
$$;

comment on function public.ingest_posts(jsonb, text) is
  'Batch insert for n8n: skips duplicate slugs/stories, enforces categories.daily_quota, reports rejects per post.';

-- Stories already covered recently, so n8n can skip them before spending on AI calls.
-- Call: POST /rest/v1/rpc/recent_sources { "days": 7 }
create function public.recent_sources(days integer default 7)
returns table (source_url text)
language sql
stable
security invoker
set search_path = ''
as $$
  select distinct public.normalize_url(u)
  from public.posts p, unnest(p.source_urls) as u
  where p.created_at >= now() - make_interval(days => recent_sources.days);
$$;

-- ─── Access control ─────────────────────────────────────────────────────────
alter table public.categories enable row level security;
alter table public.authors enable row level security;
alter table public.posts enable row level security;

create policy "Categories are public" on public.categories
  for select to anon, authenticated using (true);

create policy "Authors are public" on public.authors
  for select to anon, authenticated using (true);

create policy "Published posts are public" on public.posts
  for select to anon, authenticated
  using (status = 'published' and published_at <= now());

-- Readers may only read; writes go through the service role
revoke insert, update, delete, truncate on public.categories, public.authors, public.posts from anon, authenticated;
grant select on public.categories, public.authors, public.posts to anon, authenticated;
grant select, insert, update, delete on public.categories, public.authors, public.posts to service_role;
grant usage on type public.post_status to anon, authenticated, service_role;

revoke execute on function public.ingest_posts(jsonb, text) from public, anon, authenticated;
revoke execute on function public.recent_sources(integer) from public, anon, authenticated;
grant execute on function public.ingest_posts(jsonb, text) to service_role;
grant execute on function public.recent_sources(integer) to service_role;
