# Daily posts with a Claude subscription

Every morning at 06:00 India time, GitHub Actions runs
[`scripts/daily-posts.mjs`](../scripts/daily-posts.mjs) through the workflow
[`.github/workflows/daily-posts.yml`](../.github/workflows/daily-posts.yml).
It uses your **Claude Pro or Max subscription** through Claude Code, so it
needs no API credit.

1. **Collects headlines** from 16 trusted feeds, including Rushlane,
   MotorBeam, DriveSpark, autoX, Autocar Professional, The Hindu,
   Motorsport.com, FIA and Mint. Only stories from the last 36 hours are kept,
   and stories already used in the last 10 days are skipped.
2. **Claude Haiku plans the stories.** It groups headlines about the same
   event and assigns each story to one of the 15 site categories. Each story
   needs at least 2 different publications behind it, and each category gets
   at most 6 stories.
3. **Reads the source articles.**
4. **Claude Opus writes each article** in its own words. It works only from
   facts in the sources and never claims that AutoBeat drove or tested
   anything. It skips a story when the sources are too thin.
5. **Claude Haiku fact-checks** each article against its sources. An article
   that states an unsupported fact, copies a source's wording or makes a
   first-hand claim is dropped.
6. **Saves everything in ONE request** to Supabase (`rpc/ingest_posts`).
   The database rejects duplicates and enforces each category's daily quota.
7. **Rebuilds the website** by starting "Deploy to Hostinger".

Each run's page in the Actions tab shows a summary of what was published,
what failed the fact-check and why. The full report, with every article's
text, can be downloaded as the run's `daily-posts-report` artifact for 14
days.

## Photos

Each article gets the lead photo of the Wikipedia article about its vehicle,
for example "Toyota Innova" for an Innova Hycross story. Only freely licensed
photos are used. The author and licence are saved with the post and shown
under the photo and on the Image Credits page, because licences such as
CC BY-SA require that credit. When Wikipedia lookups fail, the job tries a
Wikimedia Commons file search, which Wikimedia sometimes refuses when it is
busy. Brand-new models, teasers and most motorsport stories often have no
free photo yet. Those posts keep the common AutoBeat image, and later runs
try again for 7 days.

Photos need the `featured_image_credit` column. Run
[`supabase/migrations/20261223000000_featured_image_credit.sql`](../supabase/migrations/20261223000000_featured_image_credit.sql)
once in Supabase → **SQL Editor**. Until then, posts are saved without
photos. To add photos to recent posts without writing new ones, run the
workflow with **Only add photos** ticked.

## Setup (once)

### 1. Get a Claude Code token on your PC

Claude Code runs on GitHub's servers, so it needs a token from your Claude
account. In a terminal (Node.js is already installed):

```sh
npm install -g @anthropic-ai/claude-code
claude setup-token
```

Sign in with the Claude account that has the subscription when the browser
opens. The terminal then prints a long-lived token that starts with
`sk-ant-oat01-`. Copy it. **Treat it like a password:** anyone who has it can
use your Claude plan.

### 2. Add the GitHub secrets

GitHub repo → **Settings → Secrets and variables → Actions → New repository
secret**:

| Name | Value |
| --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | the `sk-ant-oat01-…` token from step 1 |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → **Secret key** (`sb_secret_…`) |

`SUPABASE_URL` is already there from the website build.

### 3. Put the workflow on `main`

GitHub only runs scheduled workflows, and only shows the **Run workflow**
button, for files on the main branch. So the workflow starts working once
`feature/supabase-build` is merged into `main`.

### 4. Test run (nothing is saved)

Actions → **Daily posts** → **Run workflow**. Tick **Dry run**, set **Cap on
stories** to `2`, then run it. After about 2 minutes, open the run and read
the summary. To read the articles themselves, download the
`daily-posts-report` artifact.

### 5. Go live

Run it again without **Dry run** and with the cap at `0`, or wait for 06:00.
New posts go live about 5 minutes after the run ends.

If the old n8n workflow is still **Active** in n8n, turn it off. It needs API
credit, so it would only fail.

## Your plan's usage limits

The job uses the same usage allowance as your own chats and Claude Code.
Each article takes one Opus call and one Haiku check, and a full day is up to
90 articles (6 for each of the 15 categories).

- **Max** plans handle a full day comfortably.
- **Pro** will probably hit its usage limit partway through. When that
  happens, the job stops starting new articles, still saves and publishes
  everything already finished, and marks the reason in the summary. Your own
  Claude usage is then limited until the window resets, usually a few hours
  later.

To use less, add **repository variables** (same settings page →
**Variables** tab). No code change is needed:

| Variable | Default | Effect |
| --- | --- | --- |
| `MAX_PER_CATEGORY` | `6` | posts per category per day; `3` halves the usage |
| `WRITER_MODEL` | `opus` | `sonnet` writes well and uses much less of the plan |
| `CHECK_MODEL` | `haiku` | model that plans and fact-checks |
| `CONCURRENCY` | `3` | articles written at the same time |
| `MAX_STORIES` | `0` | hard cap on articles per run (0 = none) |

Model names are aliases, so they always use the latest Opus, Sonnet or Haiku.

## Running it on your PC instead

On a PC that is signed in to Claude Code, no token is needed:

```powershell
# PowerShell: dry run, 2 stories; prints the results and writes report.json
$env:DRY_RUN="true"; $env:MAX_STORIES="2"; $env:REPORT_FILE="report.json"; npm run daily-posts
```

In Git Bash: `DRY_RUN=true MAX_STORIES=2 REPORT_FILE=report.json npm run daily-posts`.

Without `DRY_RUN`, the run also needs `SUPABASE_SECRET_KEY` in `.env.local`.
Never commit that file.

## When something goes wrong

| Summary says | Fix |
| --- | --- |
| *Claude Code is not signed in* | The token expired or is wrong: run `claude setup-token` again and update the secret. |
| *Claude plan usage limit reached* | Expected on smaller plans; see the usage section above. |
| *No new headlines* | Every feed failed or nothing new was published; the feed list in the summary shows which. |
| *SUPABASE_URL and SUPABASE_SECRET_KEY are needed* | Add the missing secret (step 2). |
| *Supabase ingest_posts failed: HTTP 401* | The secret key is wrong; use the **Secret** key, not the publishable one. |

The feeds, categories and prompts are at the top of
[`scripts/daily-posts.mjs`](../scripts/daily-posts.mjs).
