# Supabase: AutoBeat content database

The daily posts job ([docs/daily-posts.md](../docs/daily-posts.md)) writes articles
straight into Supabase (Postgres). The website build reads
them and prerenders every page, so readers, Google and AdSense always get full
HTML and the database is never queried from the reader's browser.

```
Daily posts (GitHub Actions) ──1 request──▶ rpc/ingest_posts ──▶ posts table
     └──────────────────▶ trigger deploy ──▶ GitHub Actions build reads posts ──▶ Hostinger
```

## 1. Create the schema

Run [`migrations/20261222000000_content_schema.sql`](migrations/20261222000000_content_schema.sql)
once, in either of two ways:

- **Dashboard:** Supabase → SQL Editor → paste the file → Run.
- **CLI:** `supabase link --project-ref <ref>` then `supabase db push`.

It creates:

| Object | Purpose |
| --- | --- |
| `categories` | The 15 site categories (ids match `src/config/taxonomy.js`) and `daily_quota`, the most posts each may get per day (India time). Default 6. |
| `authors` | Bylines, keyed like `authorsByKey` in `src/config/blogData.js`. Automated posts default to `editorial`. |
| `posts` | Articles, with checks: slug format, title/excerpt/content length, no `<script>`/`<iframe>`/`on…=`/`javascript:` in the HTML, at most 12 tags. |
| `ingest_posts(posts, run_id)` | The one call n8n makes per run. Inserts each post separately, skips duplicates, enforces quotas, returns a report. |
| `recent_sources(days)` | Source URLs already covered, so n8n can skip known stories before paying for AI calls. |

Access: the public (anon/publishable) key can only **read** published posts
whose `published_at` has passed, plus categories and authors. Only the
service role (secret key) can write or call `ingest_posts` / `recent_sources`.

## 2. Keys

Supabase → Project Settings → API Keys.

| Key | Used by | Where to keep it |
| --- | --- | --- |
| Secret key (`sb_secret_…`, or legacy `service_role`) | Daily posts job | GitHub secret `SUPABASE_SECRET_KEY` only. Never in the repo or the website. |
| Publishable key (`sb_publishable_…`, or legacy `anon`) | Website build | GitHub Actions secret. |
| Project URL `https://<ref>.supabase.co` | Both | |

## 3. How n8n sends a day's posts (one request)

```http
POST https://<ref>.supabase.co/rest/v1/rpc/ingest_posts
apikey: <secret key>
Authorization: Bearer <secret key>      # only needed with the legacy service_role key
Content-Type: application/json

{
  "run_id": "{{ $execution.id }}",
  "posts": [
    {
      "title": "Tata Sierra EV launched at ₹21.49 lakh with 500 km range",
      "excerpt": "Tata's revived Sierra arrives as an EV first, priced to undercut the Creta Electric. Here is what you get for the money.",
      "content": "<p>…</p><h2>Price and variants</h2><p>…</p>",
      "category": "ev-cars",
      "tags": ["Tata", "Sierra EV", "Electric SUV"],
      "source_urls": ["https://example.com/original-report", "https://example.org/second-report"]
    }
  ]
}
```

Optional per post: `slug` (default: slugified title), `author` (default
`editorial`), `featured_image` (default: the site's common image),
`featured_image_alt`, `featured`, `status` (`published` | `draft`),
`published_at`, `source_fingerprint` (default: hash of the first source URL).

Response:

```json
{
  "received": 6,
  "inserted": 5,
  "inserted_slugs": ["tata-sierra-ev-launched-at-21-49-lakh-with-500-km-range", "…"],
  "duplicates": ["…slug already published or story already covered…"],
  "rejected": [{ "index": 4, "slug": "…", "reason": "daily quota of 6 reached for ev-cars" }]
}
```

A bad post never blocks the rest of the batch. Sending the same batch twice is
safe: the second time everything comes back under `duplicates`.

Before generating, n8n can fetch what is already covered:

```http
POST https://<ref>.supabase.co/rest/v1/rpc/recent_sources
apikey: <secret key>
Content-Type: application/json

{ "days": 7 }
```

## 4. Changing quotas

```sql
update public.categories set daily_quota = 3 where id in ('insurance', 'regional');
```

## 5. How posts reach the website

The site stays fully prerendered (AdSense needs real HTML), so it never calls
Supabase from the browser. Instead `npm run build` first runs
[`scripts/fetch-posts.mjs`](../scripts/fetch-posts.mjs), which downloads every
published post with the **publishable** key into
`src/content/supabase/` (git-ignored). The post list goes into the browser
bundle, but each article's text is only embedded in its own prerendered page,
plus `/post-content/<slug>.json` for in-app navigation. That way the site
stays fast however many posts pile up. Articles show their `source_urls` in a
"Sources" box. The writing side is described in [docs/daily-posts.md](../docs/daily-posts.md).

- **Locally:** copy `.env.example` to `.env.local` and fill in the URL and
  publishable key. Without it, the build just skips Supabase.
- **GitHub Actions:** add repository secrets `SUPABASE_URL` and
  `SUPABASE_PUBLISHABLE_KEY` (Settings → Secrets and variables → Actions). In
  CI a missing secret or a failed download stops the build, so a deploy never
  goes out without the automated posts.
- **When the site rebuilds:** on every push to `main`, from the "Run workflow"
  button, daily at 07:30 IST as a backup, when the "Daily posts" workflow has
  saved new posts, and when an outside tool such as n8n sends a
  `repository_dispatch` event:

  ```http
  POST https://api.github.com/repos/<owner>/<repo>/dispatches
  Authorization: Bearer <GitHub token with Contents: read and write on this repo>
  Accept: application/vnd.github+json

  { "event_type": "publish-posts" }
  ```

## Tests

[`tests/schema.test.mjs`](tests/schema.test.mjs) runs the migration in an
in-process Postgres (PGlite) and checks ingest, duplicates, validation, quotas
and access rules:

```bash
npm install --no-save @electric-sql/pglite
node supabase/tests/schema.test.mjs supabase/migrations/20261222000000_content_schema.sql
```
