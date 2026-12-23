# n8n: AutoBeat daily posts

> **Not in use.** This workflow calls the Claude API, which is billed
> separately from a Claude subscription. The site now uses
> [docs/daily-posts.md](../docs/daily-posts.md) instead, which runs on a
> Claude Pro/Max plan through GitHub Actions. Keep this only if you add API
> credit later.

[`autobeat-daily-posts.json`](autobeat-daily-posts.json) is an n8n workflow
that publishes the day's articles every morning at 06:00 India time. It uses
Claude only: **Claude Haiku 5.5** plans the stories and fact-checks them, and
**Claude Opus 5.5** writes the articles.

## What one run does

1. **Collects headlines** from 15 trusted feeds. The feeds include Rushlane,
   MotorBeam, DriveSpark, Motoroids, autoX, BikeAdvice, Autocar Professional,
   News18 Auto, The Hindu, EVreporter, GaadiWaadi, Motorsport.com, Autosport,
   FIA and Mint. Only stories from the last 36 hours are kept, and stories
   already used in the last 10 days are skipped.
2. **Claude Haiku plans the stories.** It groups headlines that cover the same
   event and picks the best category for each.
   - Each news post needs reports from at least 2 different publications.
   - Each category gets at most 6 posts, and fewer when there isn't enough
     real news. Nothing is padded.
3. **Downloads the full source articles** and pulls out their text.
4. **Claude Opus writes each article** in its own words, using only facts from
   those sources. Each article is 500–900 words of Indian English, credited
   to "AutoBeat Editorial Team".
5. **Claude Haiku fact-checks each article** against its sources. An article
   is dropped if it has an unsupported fact, copies a source, or claims that
   AutoBeat tested a vehicle.
6. **Saves all approved posts to Supabase in one request.** Each post lists
   its source links, and the website shows them in a "Sources" box.
7. **Tells GitHub to rebuild the website** if any posts were saved. The new
   posts are live about 5 minutes later.

## Setup (once)

### 1. Import

n8n → **Workflows** → **Add workflow** → **⋯** → **Import from file** →
choose `autobeat-daily-posts.json`.

### 2. Create 3 credentials

Create each as an **HTTP Header Auth** credential: n8n → **Credentials** →
**Add credential** → *Header Auth*. In the form, **Name** is the header name
and **Value** is the key. Click the title at the top to rename the credential.

| Credential title | Name | Value | Where to get it | Allowed domain |
| --- | --- | --- | --- | --- |
| Supabase secret key | `apikey` | `sb_secret_…` | Supabase → Project Settings → API Keys → **Secret keys** | `fpmnkvweymsclqgfysev.supabase.co` |
| Anthropic API key | `x-api-key` | `sk-ant-…` | platform.claude.com → API keys | `api.anthropic.com` |
| GitHub token | `Authorization` | `Bearer github_pat_…` (the word Bearer, a space, then the token) | GitHub → Settings → Developer settings → **Fine-grained tokens**. Give it access to **only** the website repo, with **Contents: Read and write**. | `api.github.com` |

The Anthropic API is billed separately from a Claude Pro or Max subscription.
Add prepaid credit under platform.claude.com → Billing before the first run.

Keys live only in n8n. Never paste them into the website code or a chat.

### 3. Select a credential on each HTTP node

Open each node below and choose its credential under *Authentication*. The
node's note also says which one it needs.

| Node | Credential |
| --- | --- |
| Covered recently | Supabase secret key |
| Plan stories (Claude Haiku) | Anthropic API key |
| Write article (Claude) | Anthropic API key |
| Fact-check (Claude Haiku) | Anthropic API key |
| Save to Supabase (one request) | Supabase secret key |
| Rebuild website (GitHub) | GitHub token |

### 4. Check the settings

All settings are in the **Config** node.

- `claudeModel` (`claude-opus-5-5`) and `claudeEffort` (`medium`): the writer
  model and how much it thinks. `high` gives better articles but runs slower
  and costs more.
- `checkModel` (`claude-haiku-5-5`) and `checkEffort` (`medium`): the model
  that plans stories and fact-checks.
- `maxPostsPerCategory`: up to 6 per run. Each category's `daily_quota` in
  Supabase also applies.
- `dryRun`: when `true`, the workflow writes and checks articles but saves
  nothing.

### 5. Test run

1. In **Config**, set `dryRun: true` and `maxPostsPerCategory: 1`.
2. Click **Test workflow**, which starts from the *Run now (test)* trigger.
3. When the run finishes, open **Approved posts**. You'll see the finished
   articles and a `report` that lists each dropped story and why.
4. If you're happy with them, set `dryRun: false` and `maxPostsPerCategory: 6`,
   then save.

### 6. Turn it on

Toggle the workflow to **Active**. It then runs every day at 06:00 IST. The
workflow's time zone is already set to Asia/Kolkata (⋯ → Settings).

## Good to know

- **Run time:** a full run takes about 30–60 minutes, because each article
  takes Claude Opus 1–3 minutes, 4 at a time. n8n Cloud caps how long one run
  can take, and the cap depends on your plan (⋯ → Settings → Timeout
  Workflow). If runs get cut off, lower `maxPostsPerCategory`, or raise
  *Items per Batch* on the Claude nodes if your Anthropic rate limits allow it.
- **Failed runs:** a day with nothing new to save shows up as a failed
  execution with the reason. Examples are every feed being down, or no story
  having 2 sources. To get an email when that happens, set an Error Workflow
  under ⋯ → Settings.
- **Re-running is safe.** Stories already saved come back as `duplicates` and
  aren't posted twice.
- **Cost (rough):**
  - Claude Opus 5.5 writing at medium effort: about $0.10 per article.
  - Claude Haiku 5.5 planning and fact-checking: about $0.01 per article.
  - A full day of 40–90 articles comes to about $4–10. The Anthropic Console
    shows the real figures.
- **Thin categories:** Insurance, Accessories, Reviews and Comparisons depend
  on what the feeds report that day, so they often get fewer than 6 posts. The
  workflow never invents material to fill them.
- **Adding or removing a feed:** edit the `FEEDS` list in **Config**. Choose a
  feed that lets its article pages be downloaded; sites that block this can
  only be marked `discoverOnly: true`.
