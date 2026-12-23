// Runs the Supabase migration in an in-process Postgres (PGlite) and checks it.
// Usage (from the repo root):
//   npm install --no-save @electric-sql/pglite
//   node supabase/tests/schema.test.mjs supabase/migrations/20261222000000_content_schema.sql
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  -> ${detail}`}`);
  if (!ok) failures++;
};

// Supabase's built-in roles
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
               grant usage on schema public to anon, authenticated, service_role;`);
await db.exec(readFileSync(process.argv[2], "utf8"));

const body = (n) => `<p>${"Paragraph text about the new model, its engine, prices and rivals in India. ".repeat(n)}</p><h2>Specs</h2><p>More detail.</p>`;
const post = (i, extra = {}) => ({
  title: `Test launch number ${i} arrives in India`,
  excerpt: "A short summary of the story that is long enough to pass the check.",
  content: body(15),
  category: "cars-news",
  tags: ["Test", "Launch"],
  source_urls: [`https://www.example.com/news/story-${i}?utm=x`],
  ...extra,
});
const ingest = async (posts, run_id = "run-1") =>
  (await db.query("select public.ingest_posts($1::jsonb, $2) as r", [JSON.stringify(posts), run_id])).rows[0].r;

// 1. Batch insert in one call
let r = await ingest([post(1), post(2), post(3)]);
check("batch of 3 inserted in one call", r.inserted === 3, JSON.stringify(r));
const row = (await db.query("select slug, author_key, source_fingerprint, run_id, status from public.posts where slug = 'test-launch-number-1-arrives-in-india'")).rows[0];
check("slug generated from title", !!row, "missing row");
check("author defaults to editorial", row?.author_key === "editorial", row?.author_key);
check("fingerprint derived from first source", /^[0-9a-f]{32}$/.test(row?.source_fingerprint || ""), row?.source_fingerprint);
check("run_id stored", row?.run_id === "run-1", row?.run_id);

// 2. Re-sending the same batch inserts nothing
r = await ingest([post(1), post(2)]);
check("same slugs reported as duplicates", r.inserted === 0 && r.duplicates.length === 2, JSON.stringify(r));

// 3. Same story under a new title (same source URL, different form) is a duplicate
r = await ingest([post(9, { title: "Rewritten headline for story one", source_urls: ["http://example.com/news/story-1/"] })]);
check("same source story skipped", r.inserted === 0 && r.duplicates.length === 1, JSON.stringify(r));

// 4. Per-post validation; good posts in the same batch still go in
r = await ingest([
  post(10, { category: "flying-cars" }),
  post(11, { content: body(15) + "<script>alert(1)</script>" }),
  post(12, { content: body(15).replace("<p>", '<p onclick="x()">') }),
  post(13, { content: "<p>too short</p>" }),
  post(14, { title: "Short" }),
  post(15, { status: "deleted" }),
  post(16, { category: "bikes-news" }),
]);
check("unknown category rejected", r.rejected.some((x) => x.index === 1 && /unknown category/.test(x.reason)), JSON.stringify(r.rejected));
check("<script> rejected", r.rejected.some((x) => x.index === 2 && /posts_content_safe/.test(x.reason)), JSON.stringify(r.rejected));
check("onclick attribute rejected", r.rejected.some((x) => x.index === 3 && /posts_content_safe/.test(x.reason)));
check("too-short content rejected", r.rejected.some((x) => x.index === 4 && /posts_content_length/.test(x.reason)));
check("too-short title rejected", r.rejected.some((x) => x.index === 5 && /posts_title_length/.test(x.reason)));
check("invalid status rejected", r.rejected.some((x) => x.index === 6));
check("valid post in the same batch inserted", r.inserted === 1 && r.inserted_slugs[0] === "test-launch-number-16-arrives-in-india", JSON.stringify(r));

// 5. Daily quota (cars-news already has 3 today; set quota 4 and send 3 more)
await db.exec("update public.categories set daily_quota = 4 where id = 'cars-news'");
r = await ingest([post(20), post(21), post(22)]);
check("quota stops the category at its daily limit", r.inserted === 1 && r.rejected.filter((x) => /daily quota/.test(x.reason)).length === 2, JSON.stringify(r));

// 6. Prose mentioning "one = two" or "javascript" without colon is fine
r = await ingest([post(30, { category: "ev-cars", content: body(15) + "<p>Range one = 500 km; the app is built in JavaScript.</p>" })]);
check("harmless prose not blocked", r.inserted === 1, JSON.stringify(r));

// 7. recent_sources lists covered stories, normalised
const src = (await db.query("select source_url from public.recent_sources(7)")).rows.map((x) => x.source_url);
check("recent_sources normalises URLs", src.includes("example.com/news/story-1"), JSON.stringify(src.slice(0, 3)));

// 8. Public (anon) access: read published only, no writes, no ingest
await db.exec("insert into public.posts (slug,title,excerpt,content,category_id,status) values ('draft-post','A draft post title here','An excerpt that is long enough for the check to pass.', repeat('x', 900), 'insurance', 'draft')");
await db.exec("insert into public.posts (slug,title,excerpt,content,category_id,published_at) values ('future-post','A scheduled post title','An excerpt that is long enough for the check to pass.', repeat('x', 900), 'insurance', now() + interval '1 day')");
await db.exec("set role anon");
const visible = (await db.query("select slug from public.posts")).rows.map((x) => x.slug);
check("anon sees published posts", visible.includes("test-launch-number-1-arrives-in-india"), visible.length);
check("anon cannot see drafts", !visible.includes("draft-post"));
check("anon cannot see scheduled posts", !visible.includes("future-post"));
check("anon can read categories and authors",
  (await db.query("select count(*)::int n from public.categories")).rows[0].n === 15 &&
  (await db.query("select count(*)::int n from public.authors")).rows[0].n === 5);
let blocked = false;
try { await db.exec("insert into public.posts (slug,title,excerpt,content,category_id) values ('x','x','x','x','regional')"); } catch { blocked = true; }
check("anon cannot insert", blocked);
blocked = false;
try { await db.exec("update public.posts set title = 'hacked title here' "); } catch { blocked = true; }
const stillOk = !(await db.query("select 1 from public.posts where title = 'hacked title here'")).rows.length;
check("anon cannot update", blocked || stillOk);
blocked = false;
try { await ingest([post(40)]); } catch { blocked = true; }
check("anon cannot call ingest_posts", blocked);
await db.exec("reset role");

// 9. Service role can ingest
await db.exec("set role service_role");
r = await ingest([post(50, { category: "regional" })]);
check("service_role can call ingest_posts", r.inserted === 1, JSON.stringify(r));
await db.exec("reset role");

// 10. updated_at trigger
const before = (await db.query("select updated_at from public.posts where slug = 'test-launch-number-2-arrives-in-india'")).rows[0].updated_at;
await new Promise((res) => setTimeout(res, 20));
await db.exec("update public.posts set featured = true where slug = 'test-launch-number-2-arrives-in-india'");
const after = (await db.query("select updated_at from public.posts where slug = 'test-launch-number-2-arrives-in-india'")).rows[0].updated_at;
check("updated_at refreshed on edit", after > before, `${before} -> ${after}`);

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
