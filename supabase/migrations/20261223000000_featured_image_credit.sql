-- Featured photo credits for automated posts.
--
-- The daily posts job picks a freely licensed photo from Wikimedia Commons for
-- each article. Those licences (CC BY, CC BY-SA) require crediting the author,
-- so the credit is stored next to the image and shown under it on the site:
--   { "file": "File:...", "page": "https://commons.wikimedia.org/wiki/File:...",
--     "author": "...", "license": "CC BY-SA 4.0", "licenseUrl": "https://..." }
--
-- Run once in Supabase -> SQL Editor (safe to run again).

alter table public.posts
  add column if not exists featured_image_credit jsonb;

alter table public.posts
  drop constraint if exists posts_featured_image_credit_object;
alter table public.posts
  add constraint posts_featured_image_credit_object
  check (featured_image_credit is null or jsonb_typeof(featured_image_credit) = 'object');

comment on column public.posts.featured_image_credit is
  'Attribution for featured_image when it is a third-party photo: file, page, author, license, licenseUrl, optional caption.';

-- Same as before, plus the featured_image_credit field.
create or replace function public.ingest_posts(posts jsonb, run_id text default null)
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
        featured_image, featured_image_alt, featured_image_credit, featured, status, published_at,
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
        case when jsonb_typeof(item -> 'featured_image_credit') = 'object' then item -> 'featured_image_credit' end,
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

-- Tell the API about the new column straight away
notify pgrst, 'reload schema';
