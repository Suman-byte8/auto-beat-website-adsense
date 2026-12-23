# Automated posts

Every `*.json` file in this folder is published as one article. The build
(`npm run build`) picks new files up automatically: no code change and no
import line is needed. An automation (for example an n8n workflow) only has to
commit a file here, and the push to `main` deploys it.

File name: `<slug>.json`, e.g. `tata-sierra-ev-launch-price.json`.

```json
{
  "slug": "tata-sierra-ev-launch-price",
  "title": "Tata Sierra EV launched at ₹21.49 lakh",
  "excerpt": "One or two sentences shown on cards and in search results (max ~160 characters).",
  "content": "<p>Article HTML. Use <h2> for sections, <p>, <ul>, <ol>, <table>, <blockquote>.</p>",
  "category": "ev-cars",
  "date": "2026-12-22",
  "dateModified": "2026-12-22",
  "author": "editorial",
  "tags": ["Tata", "Sierra EV", "Electric SUV"],
  "featuredImage": "/images/placeholder.jpg",
  "featuredImageAlt": "Front three-quarter view of the Tata Sierra EV",
  "featured": false
}
```

Required: `slug`, `title`, `category`, `date`, `content`.

- `category` must be one of the ids in `src/config/taxonomy.js`:
  `cars-news`, `cars-reviews`, `cars-prices`, `cars-compare`, `motorsport`,
  `bikes-news`, `bikes-reviews`, `bikes-prices`, `bikes-compare`,
  `ev-cars`, `ev-bikes`, `buying-guide`, `insurance`, `accessories`, `regional`.
  A post with an unknown category is skipped.
- `author` is a key from `authorsByKey` in `src/config/blogData.js`
  (`editorial`, `arjun`, `priya`, `rahul`, `sneha`); it defaults to `editorial`.
- `date` is `YYYY-MM-DD`. Posts are listed newest first.
- If a JSON post has the same `slug` as an older post, the JSON post wins.
- `featuredImage` is optional. Without it the post shows the common AutoBeat
  image (`/images/placeholder.jpg`, set as `defaultPostImage` in
  `src/config/siteConfig.js`). Put your own images in `public/images/`.
- Related articles are filled in automatically from the same category and tags.
