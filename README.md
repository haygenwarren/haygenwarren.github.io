# haygenwarren.github.io

Personal portfolio for Haygen Warren — physics student, researcher, and film photographer.

Built with Angular 22, TypeScript, SCSS, and a file-based content workflow.

The homepage is a personal observatory: eight destinations (seven pages and the Mission Atlas project) slowly orbit a stationary central portrait over a pixel-art deep field. The detail pages retain their reading layouts in a shared dark palette. Graphics are drawn locally with canvas and SVG; fonts use the system sans family.

On the first visit to Home in a page session, one of four short arrivals plays: radio telescope, film camera, rocket launch, or colliding neutron stars. The sequence advances on each full visit and can be replayed from the homepage. Visitors can skip it or press Escape. Reduced-motion preferences skip arrivals and stop the background and orbital motion; the manual pause preference is saved locally. The orbit also pauses while a visitor points at or keyboard-focuses a destination, so it is easy to click.

Research, Work and Education are split into sections by pill tabs (`shared/components/pill-tabs`). The open tab is kept in the URL fragment, so `/research#talks` or `/education#awards` links straight to it.

Résumé / CV on the homepage and "Let's connect" on the Photography page (commission enquiries) open the same native dialog (`shared/components/contact-request`) with email and message fields. Submitting opens a prefilled email draft to Haygen; the visitor sends it in their own email app. The site does not send email or store requests.

---

## Architecture

The site separates content from presentation. Source content lives in `content/` as structured data files and Markdown. A Node.js script processes that content into JSON assets that Angular consumes at runtime via HTTP. No backend is required.

```
content/          Source content (checked into git)
  experience/     experience.json
  education/      education.json
  photography/    photos.json  (written by `npm run photos`)
  posts/          *.md  (Markdown with YAML front matter)
  resources/      PDFs (slides, posters), resources.json, and previews/ of each first page
  site/           metadata.json, banners.json  (photo at the top of each page)
  writing/        articles.json  (published articles shown on /writing)

scripts/
  generate-content.js   Reads content/ → writes public/assets/generated/

public/
  assets/
    generated/    Output JSON (regenerated on every build — do not edit directly)
    photography/  Web copies of photographs, plus thumbs/ for the grid
    banners/      Web copies of banner-only photos (written by `npm run photos`)

src/
  app/
    core/
      models/     TypeScript interfaces (ExperienceEntry, BlogPost, etc.)
      services/   Angular services that fetch generated JSON via HttpClient
      components/
        header/   Sticky nav header with responsive hamburger
        footer/
    shared/
      components/ Reusable UI components (future)
    pages/        One directory per route, lazy-loaded
      home/
      experience/
      education/
      photography/
      writing/
      blog/
        blog-index/
        blog-post/
      about/
  styles/         Global SCSS partials (_variables, _base, _typography, _layout)
  styles.scss     Imports all partials
```

## Routes

| Path | Component |
|---|---|
| `/` | Home |
| `/experience` | Work & Projects |
| `/research` | Research |
| `/education` | Education |
| `/photography` | Film Photography |
| `/writing` | Writing (published articles) |
| `/blog` | Blog index |
| `/blog/:slug` | Individual blog post |
| `/about` | About |

All page routes are lazy-loaded.

---

## Development commands

```bash
npm start         # Generate content + serve with live reload (http://localhost:4200)
npm run build     # Generate content + production build → dist/portfolio/
npm run generate  # Re-run content generation only
npm run photos    # Turn new photo scans into web images + photos.json
```

Angular is configured for development mode on `npm start`. The production build runs automatically with `npm run build`.

---

## Adding and updating content

### Experience

Edit `content/experience/experience.json`. Each entry follows the `ExperienceEntry` interface:

```json
{
  "id": "unique-id",
  "category": "work",
  "organization": "Organization Name",
  "role": "Role Title",
  "location": "City, State",
  "startDate": "Mon YYYY",
  "endDate": null,
  "description": "One or two sentence description.",
  "highlights": ["Highlight one", "Highlight two"],
  "tags": ["tag1", "tag2"]
}
```

Set `endDate` to `null` for a current position. Use the same start and end date for a single-month experience. Entries appear in their source order within each section:

- `category: "research"` — Research experience on `/research`
- `category: "teaching"` — Teaching & mentorship on `/research`
- `category: "work"` — Professional experience on `/experience`
- `category: "project"` — Technical projects & professional development on `/experience`

An optional `url` adds an external project link. The top-level `presentations` array supplies the conference presentations on Research, with `id`, `title`, `conference`, `format`, `date`, and `location` fields.

### Education

Edit `content/education/education.json`. Each entry follows the `EducationEntry` interface. The optional top-level `awards` array supplies Scholarships & honors, with `id`, `name`, `startDate`, `endDate`, and `description` fields.

### Photography

Put full-resolution scans in `photography_portfolio_images/` (git-ignored, since some scans exceed GitHub's 100 MB file limit) and run `npm run photos`. The script writes a 2048px copy and an 800px grid image for each scan to `public/assets/photography/`, strips camera and GPS metadata, and updates `content/photography/photos.json`. Commit those outputs.

Name each scan `<film>_<location>_<camera>_<date>[_<n>].jpg`, for example `P400_GreenBank_hasselblad501c_0826_2.jpg`. Dates can be `MMYY` (`0826`) or a month and year (`august2026`, `dec2023`). Short codes are expanded by the `FILMS`, `CAMERAS` and `PLACES` tables at the top of `scripts/process-photos.js`; add a line there for a new film, camera or place (unknown codes still work but print a warning).

The only field to edit by hand is `alt`, the description read by screen readers; re-running the script keeps it. Deleting a scan and re-running removes its web copies and entry.

### Page banners

Each page except Home opens with a full-width photo banner behind the page title. `content/site/banners.json` picks the photo for each page:

```json
"work": {
  "image": "p400-mtwilson0124-3.jpg",
  "alt": "Radio and television transmission towers on Mount Wilson …",
  "focus": "50% 22%"
}
```

- **To use a new photo:** put the scan in `photography_portfolio_images/banners/` (git-ignored, so large scans are fine) and run `npm run photos`. It writes web copies to `public/assets/banners/` (plus a phone-sized one in `small/`) with a lowercase, hyphenated name: `P400_MtWilson0124_3.jpg` → `p400-mtwilson0124-3.jpg`. Put that name in `"image"` and describe the photo in `"alt"` for screen readers. Commit the web copies. Removing a scan and re-running removes its web copies.
- **To use a photo from the gallery** instead, replace `"image"` and `"alt"` with `"photo"` and its id: its filename in `public/assets/photography/` without `.jpg` (the Research banner does this).
- **`focus`** chooses which part of the photo stays in view, since the banner is much wider than most photos and crops the top and bottom: horizontal then vertical, from `0%` (left/top) to `100%` (right/bottom). Lower the second number to show more of the top of the photo, raise it to show more of the bottom. It defaults to `50% 50%`, the centre.
- **`"flip": true`** mirrors the photo left to right, for example to move a subject away from the title in the bottom-left corner (the About banner does this).

The page keys are `research`, `work`, `writing`, `education`, `photography`, `blog` and `about`. A misspelled name stops `npm start` / `npm run build` with a message naming the page. Check a banner at a few window widths, since its shape changes with the window.

### Resources (slides and posters)

The Resources section at the bottom of the About page lists PDFs. To add one:

1. Put the PDF in `content/resources/`. Its filename is what visitors get when they download it, so make it descriptive (`skynet-data-tools-slides-2026.pdf`).
2. Add an entry to `content/resources/resources.json`:

   ```json
   {
     "file": "skynet-data-tools-slides-2026.pdf",
     "title": "Developing User-Focused Data Tools for the Next-Generation Skynet Robotic Telescope Network",
     "kind": "Slides",
     "date": "2026-10",
     "related": ["nc-astronomers-meeting-2026", "sncurcs-2026"]
   }
   ```

   - `kind` is the label on the card and the link, such as `Slides` or `Poster`.
   - `date` is the year and month, `YYYY-MM`; the newest is listed first.
   - `related` (optional) lists ids of talks (`presentations`) or entries in `content/experience/experience.json`. Each one gets a "Slides (PDF)" or "Poster (PDF)" link on the Research or Work page, and their conference or organization names become the "where" line on the card. To write that line yourself instead, add `"events": ["…"]`.
3. Run `npm start`. It makes a picture of the PDF's first page for the card in `content/resources/previews/`. Commit the PDF, the preview, and `resources.json`. If the PDF changes later, the preview is remade automatically.

Previews need Poppler's `pdftoppm` (`brew install poppler`). Without it the card shows a blank preview and the build prints a note.

### Writing

Edit `content/writing/articles.json` to list a published article on the Writing page. Each entry follows the `Article` interface; articles are sorted newest first during generation, so new entries can go anywhere in the list:

```json
{
  "id": "article-url-slug",
  "title": "Article headline",
  "url": "https://www.nasaspaceflight.com/YYYY/MM/article-url-slug/",
  "date": "YYYY-MM-DD",
  "publication": "NASASpaceflight.com",
  "topic": "Science",
  "summary": "The article's opening line."
}
```

### Blog posts

Create a new Markdown file in `content/posts/` named `YYYY-MM-DD-slug.md`. The filename becomes the URL slug. Front matter fields:

```yaml
---
title: "Post Title"
date: "YYYY-MM-DD"
summary: "One-sentence description shown on the index."
tags: ["tag1", "tag2"]
published: true
---

Post body in Markdown...
```

Set `published: false` to draft a post without it appearing on the site.

---

## How content generation works

`scripts/generate-content.js` runs automatically before `ng serve` and `ng build`. It:

1. Reads structured JSON files from `content/` and passes them through to `public/assets/generated/`
2. Resolves each page banner in `content/site/banners.json` to image paths and alt text, and writes `public/assets/generated/banners.json`
3. Copies each PDF listed in `content/resources/resources.json` to `public/assets/generated/resources/` with a first-page preview (made with `pdftoppm` when missing or out of date), writes `resources.json`, and adds the PDF links to the entries and talks in `experience.json`
4. Sorts `content/writing/articles.json` newest first and writes `public/assets/generated/writing.json`
5. Reads each `.md` file in `content/posts/`, parses YAML front matter with `gray-matter`, renders the Markdown body to HTML with `marked`, and writes `public/assets/generated/posts.json`
6. Writes `public/sitemap.xml` (every page plus published posts) and `public/robots.txt`, using `url` from `content/site/metadata.json`

Angular services (`ExperienceService`, `BlogService`, etc.) fetch these JSON files via `HttpClient` and expose them to page components via RxJS Observables.

---

## Deployment

Pushing to `main` deploys automatically via GitHub Pages. The deployment workflow copies `index.html` to `404.html` so direct links can load Angular routes, and to `research.html`, `about.html` and so on, so each page's address returns a normal response rather than the 404 fallback. When adding a route, add it to that list in `.github/workflows/deploy.yml`.

### Custom domain

The site is served at https://haygenwarren.com, and haygenwarren.github.io redirects there. The domain's DNS is at Cloudflare: `A` and `AAAA` records for the bare domain point at GitHub Pages, `www` is a `CNAME` to `haygenwarren.github.io`, and every record is "DNS only" (grey cloud). The domain itself is set in the repository's Settings → Pages, not in a `CNAME` file, because the site deploys from a workflow. The address also appears in the `og:` tags in `src/index.html` and as `url` in `content/site/metadata.json`, which the build uses to write `sitemap.xml` and `robots.txt`; change all three together. When adding a route, also add it to `PAGES` in `scripts/generate-content.js` so it appears in the sitemap.

### Link previews

When the site's link is shared (LinkedIn, iMessage, Slack, Discord, X), the preview card is `public/og-image.jpg` (1200 × 630) with the title and description from the `og:` tags in `src/index.html`. Every page shares this card, since link crawlers don't run the app. To change the picture, replace the image at the same path and size. Services cache previews, so after deploying a new one, refresh it with LinkedIn's Post Inspector (linkedin.com/post-inspector) if an old card still shows.
