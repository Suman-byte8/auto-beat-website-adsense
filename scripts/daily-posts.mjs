#!/usr/bin/env node
// AutoBeat daily posts, written with a Claude subscription (Pro/Max) through
// Claude Code, so no API credit is needed.
//
// Feeds -> Claude Haiku plans stories (2+ sources each) -> Claude Opus writes
// each article -> Claude Haiku fact-checks it -> ONE request saves the batch
// to Supabase. The GitHub workflow .github/workflows/daily-posts.yml runs this
// every morning and then rebuilds the website. Guide: docs/daily-posts.md
//
// Settings come from environment variables (all optional except the secrets):
//   CLAUDE_CODE_OAUTH_TOKEN  from `claude setup-token` (not needed on a PC that is signed in to Claude Code)
//   SUPABASE_URL, SUPABASE_SECRET_KEY   (the secret key is not needed for DRY_RUN)
//   DRY_RUN=true             write and check, but do not save
//   MAX_PER_CATEGORY=6       posts per category per run
//   MAX_STORIES=0            cap on stories per run, 0 = no cap (use 2 for a quick test)
//   WRITER_MODEL=opus  CHECK_MODEL=haiku  WRITER_EFFORT=medium  CHECK_EFFORT=medium
//   CONCURRENCY=3            articles written at the same time
//   CLAUDE_BIN=claude        path to the Claude Code program
//   REPORT_FILE=report.json  where to save the full report (articles included)

import { spawn } from "node:child_process";
import { appendFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    /* optional */
  }
}

const env = process.env;
const bool = (v, d) => (v === undefined || v === "" ? d : /^(1|true|yes|on)$/i.test(v));
const num = (v, d) => (v === undefined || v === "" || !Number.isFinite(Number(v)) ? d : Number(v));

const CONFIG = {
  supabaseUrl: (env.SUPABASE_URL || "").trim().replace(/\/+$/, ""),
  // Pasted secrets often carry a stray space, newline or quotes.
  supabaseSecretKey: (env.SUPABASE_SECRET_KEY || "").trim().replace(/^["']|["']$/g, ""),
  claudeBin: env.CLAUDE_BIN || "claude",
  writerModel: env.WRITER_MODEL || "opus", // writes the articles
  writerFallback: env.WRITER_FALLBACK_MODEL || "sonnet", // used when the writer model is busy
  writerEffort: env.WRITER_EFFORT || "medium",
  checkModel: env.CHECK_MODEL || "haiku", // plans stories and fact-checks
  checkEffort: env.CHECK_EFFORT || "medium",
  maxPostsPerCategory: num(env.MAX_PER_CATEGORY, 6), // the database also enforces each category's daily_quota
  maxStories: num(env.MAX_STORIES, 0),
  concurrency: Math.max(1, num(env.CONCURRENCY, 3)),
  maxAgeHours: num(env.MAX_AGE_HOURS, 36), // only news published in this window
  maxCandidates: 220, // headlines sent to the story planner
  minSourcesPerStory: 2, // different articles behind every post
  maxSourcesPerStory: 3,
  dryRun: bool(env.DRY_RUN, false),
  reportFile: env.REPORT_FILE || "",
  claudeTimeoutMs: num(env.CLAUDE_TIMEOUT_MINUTES, 12) * 60e3,
};
const RUN_ID = env.GITHUB_RUN_ID ? `gh-${env.GITHUB_RUN_ID}-${env.GITHUB_RUN_ATTEMPT || 1}` : `local-${Date.now()}`;

// What each site category takes (ids must match the website's taxonomy).
const CATEGORIES = [
  { id: "cars-news", name: "Car News", covers: "Indian car launches, unveilings, updates, sales figures, recalls, industry news about passenger cars (non-electric first; EVs go to ev-cars)." },
  { id: "cars-reviews", name: "Car Reviews", covers: "Review roundups of a car that publications have driven: what the sources report about how it drives, comfort, features, pros and cons." },
  { id: "cars-prices", name: "Car Prices", covers: "Car price announcements, price hikes or cuts, variant-wise prices, on-road price changes, offers." },
  { id: "cars-compare", name: "Car Comparisons", covers: "Spec-and-price comparisons of two or three rival cars, built only from facts in the sources." },
  { id: "motorsport", name: "Motorsport", covers: "Formula 1, MotoGP, WRC/FIA, Indian racing and rallying." },
  { id: "bikes-news", name: "Bike News", covers: "Indian motorcycle and scooter launches, updates, sales, recalls, industry news (petrol; electric goes to ev-bikes)." },
  { id: "bikes-reviews", name: "Bike Reviews", covers: "Review roundups of a motorcycle or scooter publications have ridden, attributed to them." },
  { id: "bikes-prices", name: "Bike Prices", covers: "Two-wheeler price announcements, hikes or cuts, variant prices." },
  { id: "bikes-compare", name: "Bike Comparisons", covers: "Spec-and-price comparisons of rival two-wheelers, built only from facts in the sources." },
  { id: "ev-cars", name: "EV Cars", covers: "Electric cars, hybrids sold as EVs, charging infrastructure and EV policy for cars." },
  { id: "ev-bikes", name: "EV Bikes", covers: "Electric scooters, motorcycles and three-wheelers, EV two-wheeler policy and subsidies." },
  { id: "buying-guide", name: "Buying Guide", covers: "Practical buyer advice built on the day's news, e.g. which new launches to consider in a budget, what a rule change means for buyers." },
  { id: "insurance", name: "Insurance", covers: "Motor insurance: premiums, IRDAI rules, third-party cover, claims, FASTag/challan rules that affect owners' costs." },
  { id: "accessories", name: "Accessories", covers: "Helmets, riding gear, car care, gadgets, tyres and aftermarket products." },
  { id: "regional", name: "Regional", covers: "State-level transport news in India: RTO rules, road tax, state EV policies, regional launches, city traffic and vehicle rules." },
];

// Trusted, readable news feeds (checked Dec 2026). "filter" keeps only headlines
// matching the pattern; "discoverOnly" feeds list stories but block reading
// the article, so they help pick stories but cannot be a post's only text.
const FEEDS = [
  { source: "Rushlane", url: "https://www.rushlane.com/feed" },
  { source: "MotorBeam", url: "https://www.motorbeam.com/feed/" },
  { source: "DriveSpark", url: "https://www.drivespark.com/rss/drivespark-fb.xml" },
  { source: "Motoroids", url: "https://www.motoroids.com/feed/" },
  { source: "autoX", url: "https://www.autox.com/feed/" },
  { source: "BikeAdvice", url: "https://www.bikeadvice.in/feed/" },
  { source: "Autocar Professional", url: "https://www.autocarpro.in/rssfeeds/news" },
  { source: "News18 Auto", url: "https://www.news18.com/commonfeeds/v1/eng/rss/auto.xml" },
  { source: "The Hindu Motoring", url: "https://www.thehindu.com/life-and-style/motoring/feeder/default.rss" },
  { source: "EVreporter", url: "https://evreporter.com/feed/" },
  { source: "GaadiWaadi", url: "https://gaadiwaadi.com/feed", discoverOnly: true },
  { source: "Motorsport.com F1", url: "https://www.motorsport.com/rss/f1/news/" },
  { source: "Motorsport.com MotoGP", url: "https://www.motorsport.com/rss/motogp/news/" },
  { source: "Autosport", url: "https://www.autosport.com/rss/feed/f1" },
  { source: "FIA", url: "https://www.fia.com/rss/press-release" },
  { source: "Mint", url: "https://www.livemint.com/rss/money", filter: "insurance|irdai|premium|motor cover" },
];

// ─── helpers ────────────────────────────────────────────────────────────────
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0).padStart(5)}s]`, ...a);
const istDate = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

class StopRun extends Error {} // usage limit or sign-in problem: stop starting new work

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
  "Accept-Language": "en-IN,en;q=0.9",
};
async function fetchText(url, timeoutMs) {
  const res = await fetch(url, { headers: BROWSER_HEADERS, redirect: "follow", signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

const ENTITIES = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: "-", mdash: "-", hellip: "..." };
const decode = (s) =>
  String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const plain = (s) => decode(decode(s)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const normUrl = (u) => String(u || "").toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");

// ─── Claude Code ────────────────────────────────────────────────────────────
const workDir = mkdtempSync(join(tmpdir(), "autobeat-claude-"));

/**
 * One non-interactive Claude Code call with structured output.
 * Tools, MCP servers, settings and commands are switched off so each call
 * spends the plan's usage on the article, not on setup.
 */
function claude({ model, fallback, effort, system, prompt, schema }) {
  const args = [
    "-p",
    "--model", model,
    "--effort", effort,
    "--tools", "",
    "--strict-mcp-config",
    "--setting-sources", "project",
    "--disable-slash-commands",
    "--no-session-persistence",
    "--output-format", "json",
    "--json-schema", JSON.stringify(schema),
    "--system-prompt", system,
  ];
  if (fallback) args.push("--fallback-model", fallback);

  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(CONFIG.claudeBin, args, {
        cwd: workDir,
        env: { ...process.env, ENABLE_CLAUDEAI_MCP_SERVERS: "false", DISABLE_AUTOUPDATER: "1" },
        stdio: ["pipe", "pipe", "pipe"],
        windowsHide: true,
      });
    } catch (e) {
      return reject(new StopRun(`could not start Claude Code (${CONFIG.claudeBin}): ${e.message}`));
    }
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), CONFIG.claudeTimeoutMs);
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(new StopRun(e.code === "ENOENT" ? `Claude Code not found at "${CONFIG.claudeBin}" (set CLAUDE_BIN)` : `Claude Code failed to start: ${e.message}`));
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      let out = null;
      try {
        out = JSON.parse(stdout.trim().split("\n").pop());
      } catch {
        /* not JSON */
      }
      const message = String(out?.result || stderr || stdout || "").slice(0, 400).trim();
      if (signal) return reject(new Error(`Claude Code timed out after ${CONFIG.claudeTimeoutMs / 60e3} minutes`));
      if (!out || out.is_error) {
        const status = out?.api_error_status;
        if (status === 429 || /usage limit|hit your limit|limit reached|limit will reset|rate.?limit/i.test(message))
          return reject(new StopRun(`Claude plan usage limit reached: ${message}`));
        if (status === 401 || status === 403 || /authenticat|oauth|invalid api key|\/login|not logged in|credential/i.test(message))
          return reject(new StopRun(`Claude Code is not signed in (check CLAUDE_CODE_OAUTH_TOKEN): ${message}`));
        return reject(new Error(`Claude Code error (exit ${code}): ${message || "no output"}`));
      }
      let data = out.structured_output;
      if (data === undefined) {
        try {
          data = JSON.parse(out.result);
        } catch {
          return reject(new Error("Claude gave no structured answer" + (out.stop_reason ? ` (${out.stop_reason})` : "")));
        }
      }
      resolve(data);
    });
    child.stdin.on("error", () => {});
    child.stdin.end(prompt);
  });
}

// ─── featured photos (Wikipedia / Wikimedia Commons) ───────────────────────
// Each post gets the lead photo of the Wikipedia article about its vehicle,
// team or person. Wikipedia only returns freely licensed lead photos when asked
// (pilicense=free); the licence and author come from the file's own page and
// are stored with the image, because CC BY / CC BY-SA require a credit. The
// image is linked from upload.wikimedia.org, which Wikimedia permits.
const WIKI_HEADERS = { "User-Agent": "AutoBeatBot/1.0 (https://autobeat.in)" };
const FREE_LICENSE = /^(CC0|CC BY(-SA)?( \d(\.\d)?)?|Public domain|PD\b)/i;
const SKIP_FILE = /logo|map\b|diagram|chart|icon|flag|badge|emblem|poster|brochure|interior|dashboard|cockpit|engine|steering|\.svg|\.gif|\.tiff?$/i;
const stripHtml = (s = "") => String(s).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const keyWords = (q) =>
  String(q)
    .toLowerCase()
    .replace(/α/g, " alpha ")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 || /\d/.test(w));

async function wikiApi(host, params) {
  const qs = new URLSearchParams({ format: "json", formatversion: "2", ...params });
  const res = await fetch(`https://${host}/w/api.php?${qs}`, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(20e3) });
  if (!res.ok) throw new Error(`${host} HTTP ${res.status}`);
  return res.json();
}

async function fileInfo(file) {
  for (const host of ["commons.wikimedia.org", "en.wikipedia.org"]) {
    const page = (await wikiApi(host, {
      action: "query", titles: file, prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1280",
      iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist",
    })).query?.pages?.[0];
    if (page?.imageinfo?.[0]) return page.imageinfo[0];
  }
  return null;
}

/** Checks one file's licence, shape and URLs; returns the photo fields or null. */
function toPhoto(file, ii, alt) {
  const meta = ii.extmetadata || {};
  const license = stripHtml(meta.LicenseShortName?.value);
  const ratio = ii.width / ii.height;
  if (!FREE_LICENSE.test(license)) return null;
  if (!/^image\/(jpeg|png|webp)$/.test(ii.mime) || ii.width < 900 || ratio < 1.2 || ratio > 2.4) return null;
  // Thumbnail (1280 px) without Wikimedia's tracking parameters
  const src = String(ii.thumburl || ii.url || "").replace(/\?.*$/, "");
  if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(src) || !/^https:\/\//.test(ii.descriptionurl || "")) return null;
  return {
    featured_image: src,
    featured_image_alt: alt,
    featured_image_credit: {
      file,
      page: ii.descriptionurl,
      author: stripHtml(meta.Artist?.value).slice(0, 120) || "Unknown author",
      license,
      licenseUrl: /^https?:\/\//.test(meta.LicenseUrl?.value || "") ? meta.LicenseUrl.value.replace(/^http:/, "https:") : "",
    },
  };
}

// The file name must name the subject: make and model, or first and last name.
// Make-only articles lead with a head office or logo, and "Hyundai Motor India"
// leading with a Santro photo must not illustrate a Venue story.
const namesSubject = (file, title) => {
  const need = keyWords(title);
  const have = new Set(keyWords(file));
  return need.length >= 2 && need.slice(0, 2).every((w) => have.has(w));
};

/** Lead photo of the Wikipedia article with this exact title. */
async function wikipediaPhoto(q, used) {
  const page = (await wikiApi("en.wikipedia.org", {
    action: "query", titles: q, redirects: "1", prop: "pageimages", piprop: "name", pilicense: "free",
  })).query?.pages?.[0];
  if (!page || page.missing || !page.pageimage) return null;
  // A redirect must stay on the same make/team, not drift elsewhere
  if (!keyWords(page.title).includes(keyWords(q)[0])) return null;
  const file = "File:" + page.pageimage.replace(/_/g, " ");
  if (used.has(file) || SKIP_FILE.test(file) || !namesSubject(file, page.title)) return null;
  const ii = await fileInfo(file);
  return ii ? toPhoto(file, ii, page.title) : null;
}

/** Commons file search; Wikimedia often refuses it when busy, so it is optional. */
const commonsSearch = { available: true };
async function commonsPhoto(q, used) {
  if (!commonsSearch.available || keyWords(q).length < 2) return null;
  const data = await wikiApi("commons.wikimedia.org", {
    action: "query", generator: "search", gsrsearch: `${q} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "15",
    prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1280",
    iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist",
  });
  if (data.error) {
    if (/too-busy|ratelimit/i.test(data.error.code || "")) commonsSearch.available = false;
    return null;
  }
  const need = keyWords(q);
  for (const p of (data.query?.pages || []).sort((a, b) => a.index - b.index)) {
    if (used.has(p.title) || SKIP_FILE.test(p.title) || !p.imageinfo?.[0]) continue;
    const have = new Set(keyWords(p.title));
    if (!need.every((w) => have.has(w))) continue; // every word of the model name is in the file name
    const photo = toPhoto(p.title, p.imageinfo[0], q);
    if (photo) return photo;
  }
  return null;
}

/** First usable free photo for a list of Wikipedia article titles (most specific first). */
async function findPhoto(queries, used) {
  const titles = (queries || []).map((q) => String(q || "").trim()).filter((q) => q && q.length <= 80).slice(0, 4);
  for (const find of [wikipediaPhoto, commonsPhoto]) {
    for (const q of titles) {
      try {
        const photo = await find(q, used);
        if (photo) {
          used.add(photo.featured_image_credit.file);
          return photo;
        }
      } catch {
        /* try the next title */
      }
    }
  }
  log(`  no free photo for: ${titles.join(" | ") || "(no titles)"}`);
  return null;
}

// ─── 1. what was covered recently ───────────────────────────────────────────
async function supabaseRpc(fn, body) {
  const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: CONFIG.supabaseSecretKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120e3),
  });
  const text = await res.text();
  if (!res.ok) {
    const key = CONFIG.supabaseSecretKey;
    let hint = "";
    if (res.status === 401 || res.status === 403) {
      if (key.startsWith("sb_publishable_")) hint = " SUPABASE_SECRET_KEY holds the publishable key; it needs the Secret key (sb_secret_...).";
      else if (key.includes("•") || key.includes("*")) hint = " SUPABASE_SECRET_KEY looks like the masked key shown on screen; use the copy button to copy the full key.";
      else hint = ` SUPABASE_SECRET_KEY was not accepted (it starts "${key.slice(0, 10)}" and is ${key.length} characters long). Copy the Secret key again from Supabase -> Project Settings -> API Keys.`;
    }
    throw new Error(`Supabase ${fn} failed: HTTP ${res.status} ${text.slice(0, 300)}${hint}`);
  }
  return text ? JSON.parse(text) : null;
}

async function coveredRecently() {
  if (!CONFIG.supabaseUrl || !CONFIG.supabaseSecretKey) {
    log("No Supabase secret key: not checking which stories were already covered (fine for a dry run).");
    return new Set();
  }
  const rows = await supabaseRpc("recent_sources", { days: 10 });
  return new Set((rows || []).map((r) => r.source_url).filter(Boolean));
}

// ─── 2. feeds -> fresh headlines ────────────────────────────────────────────
const tag = (block, name) => {
  const m = block.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i"));
  return m ? m[1] : "";
};

async function gatherCandidates(covered) {
  const results = await mapLimit(FEEDS, 8, async (feed) => {
    try {
      return { feed, xml: await fetchText(feed.url, 20e3) };
    } catch (e) {
      return { feed, xml: "", error: e.message };
    }
  });
  const now = Date.now();
  const seen = new Set();
  const candidates = [];
  const feedStatus = [];
  for (const { feed, xml, error } of results) {
    const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
    let kept = 0;
    for (const block of items) {
      const title = plain(tag(block, "title"));
      const url = plain(tag(block, "link")) || plain(tag(block, "guid"));
      if (!title || !/^https?:\/\//i.test(url)) continue;
      const date = new Date(plain(tag(block, "pubDate")) || plain(tag(block, "dc:date")));
      if (isNaN(date) || now - date.getTime() > CONFIG.maxAgeHours * 3600e3) continue;
      const summary = plain(tag(block, "description")).slice(0, 400);
      if (feed.filter && !new RegExp(feed.filter, "i").test(title + " " + summary)) continue;
      const key = normUrl(url);
      if (seen.has(key) || covered.has(key)) continue;
      seen.add(key);
      candidates.push({ source: feed.source, title, url, published: date.toISOString(), summary, discoverOnly: Boolean(feed.discoverOnly) });
      kept++;
    }
    feedStatus.push({ source: feed.source, ok: Boolean(xml), items: items.length, kept, error });
  }
  candidates.sort((a, b) => b.published.localeCompare(a.published));
  return { candidates: candidates.slice(0, CONFIG.maxCandidates).map((c, i) => ({ id: "c" + (i + 1), ...c })), feedStatus };
}

// ─── 3. plan the stories (Claude Haiku) ─────────────────────────────────────
const PLAN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["stories"],
  properties: {
    stories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["category", "working_title", "angle", "candidate_ids"],
        properties: {
          category: { type: "string", enum: CATEGORIES.map((c) => c.id) },
          working_title: { type: "string" },
          angle: { type: "string" },
          candidate_ids: { type: "array", items: { type: "string" } },
        },
      },
    },
  },
};

async function planStories(candidates) {
  const system = [
    "You are the news editor of AutoBeat, an Indian automotive website. You plan today's articles from a list of headlines gathered from trusted publications.",
    "",
    "Return the stories as JSON in the given format; angle is one sentence on what the article should cover.",
    "",
    "Rules:",
    "- A story is one real event or topic. Group every headline that covers the same event into that story.",
    `- News stories (launches, updates, prices, policy, racing results) need at least ${CONFIG.minSourcesPerStory} headlines from DIFFERENT publications reporting the same event. If only one publication has it, leave it out.`,
    `- Comparison, buying-guide, review-roundup and accessories stories may combine headlines about different products, but every product or fact must come from a listed headline, with at least ${CONFIG.minSourcesPerStory} headlines in total.`,
    `- Use at most ${CONFIG.maxSourcesPerStory} candidate_ids per story; prefer the most detailed reports and avoid using only discoverOnly headlines.`,
    '- At most the "max" number of stories per category. Fewer is fine: never pad a category with weak or off-topic stories.',
    "- Each real event appears once across all categories. Pick the single best category for it.",
    "- Prefer what matters to Indian buyers and riders: launches, prices, rule changes, safety, big industry moves. For motorsport, results and major team or driver news.",
    "- Skip rumours with a single source, sponsored or promotional content, listicles of offers, and anything not about vehicles, mobility or motorsport.",
    "- Only use candidate ids that exist in the list.",
  ].join("\n");
  const user = JSON.stringify({
    today: istDate(),
    categories: CATEGORIES.map((c) => ({ id: c.id, name: c.name, covers: c.covers, max: CONFIG.maxPostsPerCategory })),
    candidates: candidates.map((c) => ({ id: c.id, publication: c.source, title: c.title, summary: c.summary.slice(0, 220), published: c.published, discoverOnly: c.discoverOnly || undefined })),
  });
  const plan = await claude({ model: CONFIG.checkModel, effort: CONFIG.checkEffort, system, prompt: user, schema: PLAN_SCHEMA });

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const known = new Set(CATEGORIES.map((c) => c.id));
  const perCategory = {};
  const usedEvents = new Set();
  const stories = [];
  for (const s of Array.isArray(plan?.stories) ? plan.stories : []) {
    if (!known.has(s.category)) continue;
    const ids = [...new Set((s.candidate_ids || []).filter((id) => byId.has(id)))].slice(0, CONFIG.maxSourcesPerStory);
    const picked = ids.map((id) => byId.get(id));
    if (picked.length < CONFIG.minSourcesPerStory) continue;
    if (picked.every((c) => c.discoverOnly)) continue;
    const eventKey = ids.slice().sort().join(",");
    if (usedEvents.has(eventKey)) continue;
    if ((perCategory[s.category] || 0) >= CONFIG.maxPostsPerCategory) continue;
    perCategory[s.category] = (perCategory[s.category] || 0) + 1;
    usedEvents.add(eventKey);
    stories.push({
      id: "s" + (stories.length + 1),
      category: s.category,
      workingTitle: String(s.working_title || "").slice(0, 200),
      angle: String(s.angle || "").slice(0, 400),
      candidates: picked,
    });
  }
  return stories;
}

// ─── 4. read the source articles ────────────────────────────────────────────
const BOILERPLATE = /^(also read|read more|subscribe|follow us|click here|download the|join our|advertisement|sponsored|copyright|all rights reserved|share this|related:|watch:)/i;
const clean = (s) => decode(String(s).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function extractText(html) {
  if (typeof html !== "string" || !html) return "";
  let body = html.replace(/<(script|style|noscript|svg|template|iframe|form|nav|header|footer|aside|figure)[\s\S]*?<\/\1>/gi, " ");
  const article = body.match(/<article[\s\S]*?<\/article>/i);
  if (article && clean(article[0]).split(" ").length > 150) body = article[0];
  const lines = [];
  for (const m of body.matchAll(/<(p|li|h2|h3|tr)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)) {
    const t =
      m[1].toLowerCase() === "tr"
        ? [...m[2].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => clean(c[1])).join(" | ")
        : clean(m[2]);
    if (t.length < 25 || BOILERPLATE.test(t)) continue;
    lines.push(m[1].toLowerCase().startsWith("h") ? "## " + t : t);
  }
  return [...new Set(lines)].join("\n").split(" ").slice(0, 1800).join(" ");
}

async function readSources(stories) {
  const urls = [...new Set(stories.flatMap((s) => s.candidates.filter((c) => !c.discoverOnly).map((c) => c.url)))];
  const textByUrl = new Map();
  await mapLimit(urls, 8, async (url) => {
    try {
      textByUrl.set(url, extractText(await fetchText(url, 25e3)));
    } catch {
      textByUrl.set(url, "");
    }
  });
  return textByUrl;
}

// ─── 5. write + fact-check one story ────────────────────────────────────────
const ARTICLE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["publish", "skip_reason", "title", "excerpt", "content_html", "tags", "image_queries"],
  properties: {
    publish: { type: "boolean", description: "false when the sources do not support a solid, accurate article" },
    skip_reason: { type: "string", description: "why publish is false; empty otherwise" },
    title: { type: "string", description: "headline, 50-95 characters" },
    excerpt: { type: "string", description: "one or two sentences, 140-200 characters, no clickbait" },
    content_html: { type: "string", description: "the article body as HTML" },
    tags: { type: "array", items: { type: "string" }, description: "3-8 short tags: brands, models, topics" },
    image_queries: {
      type: "array",
      items: { type: "string" },
      description: "1-4 English Wikipedia article titles whose lead photo would suit the article, most specific first",
    },
  },
};

const IMAGE_QUERY_RULE =
  "Photo: give English Wikipedia article titles (exact article names, not search phrases) for the main vehicle, most specific first, then the model family, e.g. \"Toyota Innova Hycross\", \"Toyota Innova\" (not the make alone). For motorsport use the team's current car first, then the team (\"McLaren MCL39\", \"McLaren\"); for policy or industry news, the main vehicle or company involved.";

const WRITER_SYSTEM = [
  'You write for AutoBeat (autobeat.in), an Indian automotive news site. Readers are Indian car and bike buyers and enthusiasts. The byline is "AutoBeat Editorial Team".',
  "",
  "You receive a story brief and the text of 2-3 reports from other publications. Write ONE original article about it.",
  "",
  "Accuracy (most important):",
  "- Use only facts stated in the sources: names, prices, dates, specifications, figures and quotes. Never add facts from memory or guesswork, even if you believe them.",
  "- If sources disagree, say so or use the figure the manufacturer or authority gave.",
  "- Keep figures exactly as given, in Indian style: Rs 12.49 lakh (ex-showroom), Rs 1.2 crore, km/l, kWh, bhp/PS, Nm.",
  '- Never claim AutoBeat drove, rode, tested or saw anything. For reviews, attribute impressions to the publication (for example: "autoX found the ride firm at low speeds").',
  "- Quotes: only short quotes that appear in a source, attributed to the person and source.",
  "- If the sources are too thin, contradictory or off-topic for a useful article, set publish to false and explain in skip_reason.",
  "",
  "Originality:",
  "- Write entirely in your own words and your own structure. Do not reuse any source sentence, and never copy more than six consecutive words from a source (except names, model names, quotes and spec values).",
  "- Bring the reports together: combine facts across sources and explain what it means for buyers in India.",
  "",
  "Format:",
  "- content_html: 500-900 words. Allowed tags only: <p>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote>, <table>, <thead>, <tbody>, <tr>, <th>, <td>. No links, images, scripts, styles, classes or inline attributes.",
  "- Start with one or two paragraphs that answer what happened (no heading before them). Then 3-5 <h2> sections. Use a <table> when there are prices, variants or specs to compare.",
  "- End with a short section on what it means for buyers (or for the championship, in motorsport).",
  '- Plain, confident British/Indian English. No hype words (game-changer, revolutionary), no "In conclusion", no questions to the reader, no emojis.',
  "- title: specific and factual, 50-95 characters, no clickbait, no year unless it matters.",
  "- excerpt: 140-200 characters summarising the key facts.",
  "- image_queries: " + IMAGE_QUERY_RULE,
].join("\n");

const VERDICT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["verdict", "problems"],
  properties: {
    verdict: { type: "string", enum: ["pass", "fail"] },
    problems: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["quote", "issue"],
        properties: { quote: { type: "string" }, issue: { type: "string" } },
      },
    },
  },
};

const CHECKER_SYSTEM = [
  "You are a strict fact-checker for an Indian automotive news site. Compare the ARTICLE with the SOURCES.",
  'Return JSON in the given format: verdict "pass" or "fail", and for each problem the article text it concerns (quote) and what is wrong (issue).',
  "Fail the article if ANY of these is true:",
  "- A name, price, date, number, specification or quote is not supported by the sources or contradicts them.",
  "- It states facts that appear in none of the sources (invented or from general knowledge).",
  "- It copies a source: a sentence or a run of more than about 12 consecutive words taken from a source (names, model names, quotes and spec values do not count).",
  "- It claims AutoBeat itself drove, rode, tested or witnessed something.",
  "Rounding, paraphrase, opinions clearly framed as analysis, and general explanations (what ADAS is, what ex-showroom means) are fine. List only material problems.",
].join("\n");

const ALLOWED_TAGS = new Set(["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "b", "i", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "br"]);
function sanitize(html) {
  return String(html || "")
    .replace(/<(script|style|iframe|object|embed|form|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-z0-9]+)(?:\s[^>]*)?>/gi, (tagText, name) => {
      const n = name.toLowerCase();
      if (!ALLOWED_TAGS.has(n)) return "";
      return tagText.startsWith("</") ? "</" + n + ">" : "<" + n + ">";
    })
    .replace(/javascript\s*:/gi, "")
    .trim();
}
const countWords = (s) => String(s).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
function clip(s, max) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  return s.slice(0, s.lastIndexOf(" ", max - 1)).replace(/[,;:.\s]+$/, "") + "...";
}

async function writeStory(story, textByUrl) {
  const sources = story.candidates.map((c) => ({
    source: c.source,
    title: c.title,
    url: c.url,
    published: c.published,
    text: c.discoverOnly ? "" : textByUrl.get(c.url) || "",
    summary: c.summary,
  }));
  if (!sources.some((s) => s.text.split(" ").length >= 120)) return { dropped: "could not read enough source text" };

  const category = CATEGORIES.find((c) => c.id === story.category);
  const brief = [
    "Today (India): " + istDate(),
    `Category: ${category.name} (${category.covers})`,
    "Working title: " + story.workingTitle,
    "Angle: " + story.angle,
    "",
    ...sources.map((s, i) =>
      [`=== SOURCE ${i + 1}: ${s.source} | ${s.title} | published ${s.published} | ${s.url}`, s.text || `(Full text unavailable. Feed summary: ${s.summary})`].join("\n"),
    ),
  ].join("\n");

  const a = await claude({ model: CONFIG.writerModel, fallback: CONFIG.writerFallback, effort: CONFIG.writerEffort, system: WRITER_SYSTEM, prompt: brief, schema: ARTICLE_SCHEMA });
  if (!a.publish) return { dropped: "writer skipped it: " + a.skip_reason };

  const content = sanitize(a.content_html);
  const article = {
    title: clip(a.title, 200),
    excerpt: clip(a.excerpt, 300),
    content,
    tags: (a.tags || []).map((t) => String(t).trim()).filter(Boolean).slice(0, 8),
  };
  if (article.title.length < 10) return { dropped: "title too short" };
  if (article.excerpt.length < 40) return { dropped: "excerpt too short" };
  if (content.length < 800 || countWords(content) < 300) return { dropped: "article too short" };

  const payload = [
    "=== ARTICLE",
    "Title: " + article.title,
    "Excerpt: " + article.excerpt,
    content.replace(/<\/(p|h2|h3|li|tr)>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " "),
    "",
    ...sources.map((s, n) => `=== SOURCE ${n + 1}: ${s.source} | ${s.title}\n${s.text || "(feed summary only)"}`),
  ].join("\n");
  const verdict = await claude({ model: CONFIG.checkModel, effort: CONFIG.checkEffort, system: CHECKER_SYSTEM, prompt: payload, schema: VERDICT_SCHEMA });
  if (verdict?.verdict !== "pass") return { failedCheck: true, article, problems: (verdict?.problems || []).slice(0, 5) };

  const photo = photos.enabled ? await findPhoto(a.image_queries, photos.used) : null;
  return {
    post: {
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      category: story.category,
      tags: article.tags,
      source_urls: sources.map((s) => s.url),
      author: "editorial",
      ...photo,
    },
  };
}

// ─── 6. photos for recent posts that have none ─────────────────────────────
const photos = { enabled: false, used: new Set() };

async function supabaseRest(path, init = {}) {
  const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: CONFIG.supabaseSecretKey, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(60e3),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${init.method || "GET"} ${path.split("?")[0]}: HTTP ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

/** Photos need the featured_image_credit column (migration 20261223000000); without it no photo is used. */
async function checkPhotoSupport() {
  if (!CONFIG.supabaseUrl || !CONFIG.supabaseSecretKey) return CONFIG.dryRun; // dry run without a key: still show the choice
  try {
    await supabaseRest("posts?select=featured_image_credit&limit=1");
    return true;
  } catch (e) {
    log("Photos are off: the featured_image_credit column is missing. Run supabase/migrations/20261223000000_featured_image_credit.sql in Supabase.");
    return false;
  }
}

const PHOTO_PLAN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["slug", "image_queries"],
        properties: { slug: { type: "string" }, image_queries: { type: "array", items: { type: "string" } } },
      },
    },
  },
};

async function backfillPhotos() {
  if (!photos.enabled || !CONFIG.supabaseSecretKey) return 0;
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const rows = await supabaseRest(
    `posts?select=slug,title,tags&featured_image=is.null&status=eq.published&published_at=gte.${since}&order=published_at.desc&limit=40`,
  );
  if (!rows?.length) return 0;
  log(`Finding photos for ${rows.length} earlier posts without one.`);
  const plan = await claude({
    model: CONFIG.checkModel,
    effort: "low",
    system: "For each news article, suggest photos for it. " + IMAGE_QUERY_RULE + " Return every slug you were given.",
    prompt: JSON.stringify(rows.map((r) => ({ slug: r.slug, title: r.title, tags: r.tags }))),
    schema: PHOTO_PLAN_SCHEMA,
  });
  const bySlug = new Map((plan?.items || []).map((i) => [i.slug, i.image_queries]));
  let added = 0;
  for (const row of rows) {
    const photo = await findPhoto(bySlug.get(row.slug), photos.used);
    if (!photo) continue;
    if (!CONFIG.dryRun) {
      await supabaseRest(`posts?slug=eq.${encodeURIComponent(row.slug)}&featured_image=is.null`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(photo),
      });
    }
    added++;
    report.photosAdded.push({ slug: row.slug, file: photo.featured_image_credit.file });
    log(`  photo for ${row.slug}: ${photo.featured_image_credit.file}`);
  }
  return added;
}

// ─── run ────────────────────────────────────────────────────────────────────
const report = {
  runId: RUN_ID,
  date: istDate(),
  dryRun: CONFIG.dryRun,
  models: { writer: CONFIG.writerModel, check: CONFIG.checkModel },
  feeds: [],
  candidates: 0,
  planned: 0,
  approved: 0,
  approvedByCategory: {},
  saved: null,
  failedFactCheck: [],
  dropped: [],
  stoppedEarly: null,
  error: null,
  photosAdded: [],
  posts: [],
};

function finish(exitCode) {
  report.minutes = Math.round((Date.now() - t0) / 6e4);
  if (CONFIG.reportFile) writeFileSync(CONFIG.reportFile, JSON.stringify(report, null, 2));
  const inserted = report.saved?.inserted ?? 0;
  const rebuild = !CONFIG.dryRun && (inserted > 0 || report.photosAdded.length > 0);
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `inserted=${inserted}\nrebuild=${rebuild}\n`);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, summaryMarkdown());
  try {
    rmSync(workDir, { recursive: true, force: true });
  } catch {
    /* ignore */
  }
  log(`Done: ${report.approved} approved, ${inserted} saved${CONFIG.dryRun ? " (dry run: nothing saved)" : ""}.`);
  process.exit(exitCode);
}

function summaryMarkdown() {
  const lines = [`## AutoBeat daily posts, ${report.date}${report.dryRun ? " (dry run)" : ""}`, ""];
  if (report.error) lines.push(`**Stopped:** ${report.error}`, "");
  if (report.stoppedEarly) lines.push(`**Stopped early:** ${report.stoppedEarly}`, "");
  lines.push(`Headlines: ${report.candidates} · stories planned: ${report.planned} · approved: ${report.approved} · saved: ${report.saved?.inserted ?? 0}`, "");
  if (report.posts.length)
    lines.push("### Approved", ...report.posts.map((p) => `- **${p.category}**: ${p.title}${p.featured_image ? "" : " _(common image: no free photo found)_"}`), "");
  if (report.photosAdded.length) lines.push("### Photos added to earlier posts", ...report.photosAdded.map((p) => `- ${p.slug}: ${p.file}`), "");
  if (report.failedFactCheck.length)
    lines.push("### Failed fact-check", ...report.failedFactCheck.map((f) => `- ${f.title}: ${(f.problems[0]?.issue || "").slice(0, 160)}`), "");
  if (report.dropped.length) lines.push("### Not written", ...report.dropped.map((d) => `- ${d.story}: ${d.reason}`), "");
  return lines.join("\n") + "\n";
}

try {
  log(`Run ${RUN_ID}: writer=${CONFIG.writerModel}, checker=${CONFIG.checkModel}, max ${CONFIG.maxPostsPerCategory}/category${CONFIG.dryRun ? ", DRY RUN" : ""}`);
  if (!CONFIG.dryRun && (!CONFIG.supabaseUrl || !CONFIG.supabaseSecretKey)) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are needed to save posts (or set DRY_RUN=true).");

  photos.enabled = await checkPhotoSupport();
  if (bool(env.PHOTOS_ONLY, false)) {
    // Only add photos to recent posts that have none; write nothing new.
    if (!photos.enabled) throw new Error("Photos are off: run the featured_image_credit migration in Supabase first.");
    const added = await backfillPhotos();
    log(`Photos added to ${added} posts.`);
    finish(0);
  }
  const covered = await coveredRecently();
  const { candidates, feedStatus } = await gatherCandidates(covered);
  report.feeds = feedStatus;
  report.candidates = candidates.length;
  log(`${candidates.length} fresh headlines from ${feedStatus.filter((f) => f.ok).length}/${FEEDS.length} feeds (${covered.size} covered recently).`);
  if (!candidates.length) throw new Error("No new headlines. Feeds: " + JSON.stringify(feedStatus));

  let stories = await planStories(candidates);
  if (CONFIG.maxStories > 0) stories = stories.slice(0, CONFIG.maxStories);
  report.planned = stories.length;
  log(`Planned ${stories.length} stories.`);
  if (!stories.length) throw new Error("The planner found no story with enough sources today.");

  const textByUrl = await readSources(stories);
  log(`Read ${[...textByUrl.values()].filter(Boolean).length}/${textByUrl.size} source articles.`);

  let stop = null;
  const posts = [];
  await mapLimit(stories, CONFIG.concurrency, async (story) => {
    if (stop) return report.dropped.push({ story: story.workingTitle, category: story.category, reason: "not started: run stopped early" });
    try {
      const r = await writeStory(story, textByUrl);
      if (r.post) {
        posts.push(r.post);
        log(`  ✓ [${story.category}] ${r.post.title}`);
      } else if (r.failedCheck) {
        report.failedFactCheck.push({ title: r.article.title, category: story.category, problems: r.problems });
        log(`  ✗ fact-check failed: ${r.article.title}`);
      } else {
        report.dropped.push({ story: story.workingTitle, category: story.category, reason: r.dropped });
        log(`  – ${story.workingTitle}: ${r.dropped}`);
      }
    } catch (e) {
      if (e instanceof StopRun) stop = stop || e.message;
      report.dropped.push({ story: story.workingTitle, category: story.category, reason: e.message.slice(0, 300) });
      log(`  ! ${story.workingTitle}: ${e.message.slice(0, 200)}`);
    }
  });
  report.stoppedEarly = stop;
  report.posts = posts;
  report.approved = posts.length;
  report.approvedByCategory = posts.reduce((m, p) => ((m[p.category] = (m[p.category] || 0) + 1), m), {});

  if (posts.length && !CONFIG.dryRun) {
    report.saved = await supabaseRpc("ingest_posts", { posts, run_id: RUN_ID });
    log("Supabase:", JSON.stringify(report.saved).slice(0, 500));
  }
  log(`${posts.filter((p) => p.featured_image).length}/${posts.length} new posts have a photo.`);
  if (!stop) {
    try {
      await backfillPhotos();
    } catch (e) {
      log("Photos for earlier posts skipped:", e.message.slice(0, 200));
    }
  }
  if (!posts.length) {
    report.error = stop || "No article passed today.";
    finish(1);
  }
  finish(0);
} catch (e) {
  report.error = e.message;
  log("FAILED:", e.message);
  finish(1);
}
