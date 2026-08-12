# Requirements Document

## Introduction

AutoBeat.in is a React/Vite SPA automobile blog targeting the Indian market that has received a Google AdSense "Low Value Content" policy violation. The site has substantive articles but several structural and content quality deficiencies that prevent it from passing AdSense review. This feature addresses all identified issues to permanently satisfy AdSense's content quality requirements — specifically around unique high-quality content, good user experience, clear E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) signals, topical focus, and transparent authorship and editorial standards.

## Glossary

- **BlogListPage**: The React page component (`/src/pages/BlogListPage.jsx`) that renders category listing pages (e.g., `/cars/news`, `/insurance`).
- **BlogPostPage**: The React page component (`/src/pages/BlogPostPage.jsx`) that renders individual article pages (e.g., `/post/:slug`).
- **AuthorBio**: The React component (`/src/components/AuthorBio.jsx`) that renders the author information block at the bottom of each post.
- **categoryIntros**: The config object (`/src/config/categoryIntros.js`) containing editorial intro text and detail paragraphs for each category.
- **pathToCategoryMap**: The mapping object inside `BlogListPage.jsx` that translates URL paths to category slugs.
- **DEFAULT_AUTHOR**: The single shared author object in `/src/config/author.js` used by all posts.
- **Author_Profile**: A named individual author entry with credentials, avatar URL, bio, and an associated profile URL.
- **Reading_Time_Calculator**: A utility function that estimates reading time from an HTML content string.
- **Category_Intro_Block**: The UI section rendered above the article grid on listing pages, containing the category intro and detail text from `categoryIntros`.
- **EditorialPolicyPage**: A new static page at `/editorial-policy` describing AutoBeat.in's content standards, sourcing practices, and review process.
- **Post**: A JavaScript object representing a single blog article, containing fields: `id`, `slug`, `title`, `excerpt`, `content` (HTML string), `author`, `date`, `dateModified`, `category`, `featuredImage`, `featuredImageAlt`, `tags`, `relatedPosts`, `featured`.
- **E-E-A-T**: Google's framework of Experience, Expertise, Authoritativeness, and Trustworthiness used to evaluate content quality.
- **IRDAI**: Insurance Regulatory and Development Authority of India — the regulator referenced in insurance posts.
- **Motorsport_Category**: The `motorsport` category slug, currently absent from `pathToCategoryMap` in `BlogListPage.jsx`, causing its listing page to 404.

---

## Requirements

### Requirement 1: Category Intro Block on Listing Pages

**User Story:** As a site visitor (and as a Google crawler), I want to see a meaningful editorial introduction on every category listing page, so that the page communicates genuine topical expertise rather than appearing as a thin directory of article links.

#### Acceptance Criteria

1. WHEN a visitor navigates to any category listing page (e.g., `/cars/news`, `/insurance`, `/regional`), THE BlogListPage SHALL render the `Category_Intro_Block` above the article grid, displaying both the `intro` and `detail` fields from `categoryIntros` for the current category.
2. THE Category_Intro_Block SHALL render the `intro` text as a visually prominent paragraph and the `detail` text as a secondary paragraph, styled distinctly from the article count label.
3. IF no `categoryIntros` entry exists for the current category, THEN THE BlogListPage SHALL always render the category name heading and article count as fallback content; any intro block rendered in this state SHALL NOT cause a JavaScript error or a blank page.
4. THE Category_Intro_Block SHALL be visible to search engine crawlers (server-side rendered HTML or static HTML, not hidden behind a client-only interaction).
5. WHEN the `motorsport` category is accessed at its URL, THE BlogListPage SHALL correctly resolve the `motorsport` category slug and display motorsport posts — the `pathToCategoryMap` SHALL include a `motorsport` entry.

---

### Requirement 2: Named Individual Authors with Credentials

**User Story:** As a reader evaluating content trustworthiness, I want to see clearly identified named authors with real credentials on each article, so that I can assess the expertise behind the content.

#### Acceptance Criteria

1. THE System SHALL define at least three named `Author_Profile` objects in `/src/config/author.js`, each containing: `name` (full name string), `role` (editorial role string), `bio` (minimum 50-word description of relevant expertise), `avatar` (URL to a distinct author image), and `url` (a valid internal path to the author's profile or the About page).
2. WHEN an `Author_Profile` does not have a real individual photo available, THE System SHALL use a professionally styled placeholder specific to that author (not the site logo) as the `avatar` value.
3. THE AuthorBio component SHALL render the author's `url` as a clickable link wrapping the author's name, so that readers and crawlers can navigate to an author profile page.
4. THE AuthorBio component SHALL NOT use the AutoBeat site logo (`autobeat_logo.png`) as the author avatar image.
5. THE System SHALL assign different named `Author_Profile` objects to different post categories, so that not all posts share the same single author entry.
6. WHERE an individual post already references `DEFAULT_AUTHOR`, THE System SHALL update that post to reference a named `Author_Profile` appropriate to its content category.

---

### Requirement 3: "Last Updated" Date Signal on Posts

**User Story:** As a reader and as a search engine crawler, I want to see when an article was last updated, so that I can assess the freshness and ongoing maintenance of the content.

#### Acceptance Criteria

1. WHEN a post's `dateModified` field is present AND its value differs from the `date` field, THE BlogPostPage SHALL display a "Last Updated" date in the article header.
2. WHEN a post has no `dateModified` field, OR WHEN `dateModified` equals `date`, THE BlogPostPage SHALL display only the published date without a "Last Updated" label.
3. THE System SHALL add a `dateModified` field to all existing posts in `/src/config/blogs/` that have been reviewed or would benefit from a freshness signal, with a value no earlier than their `date` field.
4. THE BlogPostPage `<time>` element for the last-updated date SHALL carry a `dateTime` attribute containing the ISO 8601 formatted `dateModified` value, so that structured data parsers can read it.
5. THE Article Info sidebar widget in BlogPostPage SHALL also display the "Last Updated" date when `dateModified` is present, alongside the existing "Published" date.

---

### Requirement 4: Reading Time Estimate on Posts

**User Story:** As a reader, I want to see an estimated reading time for each article, so that I can decide whether I have time to read it now and signal to search engines that the content has substance.

#### Acceptance Criteria

1. THE System SHALL provide a `Reading_Time_Calculator` utility function that accepts an HTML content string and returns a reading time estimate in whole minutes, calculated at 200 words per minute (Indian average reading speed for English content), with a minimum of 1 minute.
2. THE Reading_Time_Calculator SHALL strip HTML tags before counting words, so that markup does not inflate the word count.
3. THE BlogPostPage SHALL display the reading time estimate in the article header, near the author name and published date.
4. THE BlogCard component SHALL display the reading time estimate on listing page cards, so that readers can gauge article length before clicking.
5. WHEN the calculated reading time is 1 minute, THE System SHALL display "1 min read". WHEN it is greater than 1 minute, THE System SHALL display "<N> min read".

---

### Requirement 5: Remove Off-Topic Non-Automotive Insurance Posts

**User Story:** As an AdSense reviewer evaluating topical focus, I want AutoBeat.in's insurance section to contain only automotive insurance content, so that the site demonstrates clear topical relevance to the automotive domain.

#### Acceptance Criteria

1. THE System SHALL remove post `post-1108` ("Health Insurance for Senior Citizens in India 2026") from the published blog post data, as it is not automotive content.
2. THE System SHALL remove post `post-1109` ("Term Insurance Guide India 2026") from the published blog post data, as it is not automotive content.
3. WHEN any remaining insurance post references `post-1108` or `post-1109` in its `relatedPosts` array, THE System SHALL remove those references. IF no valid automotive insurance replacement posts exist, THE System SHALL leave the `relatedPosts` array empty rather than referencing non-automotive content.
4. THE insurance category SHALL contain only posts directly related to automotive vehicle insurance, including car insurance, bike insurance, commercial vehicle insurance, EV insurance, NCB, and claims processes.

---

### Requirement 6: Motorsport Category Route Fix

**User Story:** As a visitor navigating to `/motorsport`, I want to reach a working category listing page instead of a 404 error, so that I can read motorsport content on the site.

#### Acceptance Criteria

1. THE App SHALL include a React Router `<Route>` for the path `/motorsport` pointing to `BlogListPage`.
2. THE pathToCategoryMap in BlogListPage SHALL include an entry mapping `"motorsport"` to the category slug `"motorsport"`.
3. WHEN a visitor accesses `/motorsport`, THE BlogListPage SHALL render a listing of motorsport posts rather than an empty "No articles found" state or a 404 page.
4. THE BlogListPage SHALL include the `motorsport` category entry in the `categoryIntros` display, rendering the motorsport intro text above the article grid.

---

### Requirement 7: Editorial Policy Page

**User Story:** As an AdSense reviewer assessing site transparency, I want to find a clear Editorial Policy page on AutoBeat.in, so that I can verify the site has defined content standards and is not a content farm.

#### Acceptance Criteria

1. THE System SHALL create a new page component `EditorialPolicyPage` at the route `/editorial-policy` that is accessible via a link in the site footer.
2. THE EditorialPolicyPage SHALL include, at minimum, the following sections: Editorial Independence, Content Standards, Sourcing and Verification, Author Credentials, Correction Policy, and Advertising Disclosure.
3. THE EditorialPolicyPage SHALL explicitly state that AutoBeat.in covers only automotive topics for the Indian market and does not publish unrelated content.
4. THE EditorialPolicyPage SHALL be linked from the site `Footer` component with the label "Editorial Policy".
5. THE EditorialPolicyPage SHALL have a valid `<Helmet>` title and meta description for SEO.
6. THE App SHALL register the `/editorial-policy` route in the React Router `<Routes>` configuration.

---

### Requirement 8: Author Bio Avatar Distinctness

**User Story:** As a reader evaluating content credibility, I want each author's avatar image to be a recognisable individual representation rather than the site logo, so that I perceive the authorship as genuine and credible.

#### Acceptance Criteria

1. THE AuthorBio component SHALL read the author avatar from `author.avatar` field on the `Author_Profile` object, rather than importing `autobeat_logo.png` directly as a hardcoded fallback.
2. IF `author.avatar` is absent or fails to load, THEN THE AuthorBio component SHALL fall back to the existing `no-image.png` placeholder rather than the site logo.
3. THE System SHALL define unique avatar placeholder values for each named `Author_Profile` (per Requirement 2), distinguishable from the site logo, even if real photos are not available.

---

### Requirement 9: Category Listing Page SEO Heading Structure

**User Story:** As a search engine crawler evaluating page quality, I want each category listing page to have a descriptive H1 followed by an editorial intro paragraph, so that the page content signals topical expertise rather than being treated as thin navigation.

#### Acceptance Criteria

1. THE BlogListPage SHALL render the category name as the `<h1>` element, followed immediately by the `Category_Intro_Block` containing the `intro` paragraph.
2. THE BlogListPage SHALL render the article count label (`"X articles found"`) below the `Category_Intro_Block`, not immediately after the `<h1>`.
3. THE BlogListPage `<h1>` SHALL be unique per page — using the category label rather than a generic site-wide phrase.
4. THE Category_Intro_Block text SHALL be unique per category, sourced from `categoryIntros.js`, and SHALL NOT be duplicated across multiple category pages.
