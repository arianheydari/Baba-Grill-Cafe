# SEO, AEO & GEO Implementation Plan

> **Scope:** Improve Baba Cafe & Grill's discoverability across traditional search engines, answer engines, and generative AI results.
>
> **Strategy:** 70% local discovery, 30% brand authority.
>
> **Status:** Planning approved, implementation not started.
>
> **Last updated:** 2026-06-24

---

## 1. Goals

### SEO - Search Engine Optimization

Improve how the site appears in Google Search, local search, link previews, and crawlers.

- Keep page metadata complete, accurate, and page-specific.
- Ensure canonical URLs resolve to the production domain.
- Keep sitemap and robots configuration clean and crawlable.
- Strengthen local restaurant signals: name, address, phone, opening hours, cuisine, and location.

### AEO - Answer Engine Optimization

Make the site easier for Google AI Overviews, featured snippets, and "People also ask" surfaces to answer from.

- Add visible FAQ content using natural question-and-answer phrasing.
- Keep answers concise, factual, and useful.
- Mirror important facts in structured data after the visible content exists.
- Use restaurant-specific answer targets: halal/dietary needs, bookings, groups, takeaway, opening hours, location, and recommended dishes.

### GEO - Generative Engine Optimization

Make Baba easier for AI systems to understand, summarize, and cite accurately.

- Add entity-rich content about Persian food, Baba's location, menu, and story.
- Use static articles to build lightweight authority without introducing a CMS.
- Keep facts consistent across page copy, metadata, JSON-LD, sitemap, and Google Business Profile.

---

## 2. Current Codebase Baseline

The site already has a strong SEO foundation:

- Next.js App Router routes currently include `/`, `/menu`, `/about`, and `/contact`.
- Central metadata lives in `src/lib/metadata/`.
- Root metadata is built from `buildDefaultMetadata()`.
- Menu, About, and Contact use `buildPageMetadata()`.
- `Restaurant` JSON-LD already exists in `src/lib/metadata/jsonLd.ts`.
- `sitemap.ts` already generates `/sitemap.xml`.
- `robots.ts` already generates `/robots.txt` and points to the sitemap.
- `manifest.ts` and Open Graph assets already exist.

Known gaps to address:

- Confirm the real production domain before relying on canonical URLs.
- Add dedicated home metadata if needed.
- Make Open Graph and Twitter metadata page-specific, not only globally shared.
- Add metadata for all new pages.
- Add visible FAQ content.
- Add static articles under `/articles`.
- Add structured data for FAQ, menu, breadcrumbs, and supporting business entities.
- Tune sitemap entries for all working pages, including article pages.
- Use real `lastModified` values instead of always using the current date.

---

## 3. Phase 0 - Foundation Checks

Before changing metadata or structured data, confirm the business and deployment facts that all SEO surfaces depend on.

### Tasks

- Confirm the final production domain for `NEXT_PUBLIC_SITE_URL`.
- Confirm whether the live domain is the Vercel URL or a custom domain.
- Confirm the exact public business name to use everywhere.
- Confirm name, address, and phone match Google Business Profile.
- Audit the public contact email currently shown in code.
- Confirm opening hours are still accurate.
- Confirm Instagram URL is the preferred public social profile.
- Verify Google Search Console access.
- Submit sitemap in Google Search Console after sitemap updates ship.
- Confirm Google Business Profile has matching address, phone, hours, website URL, cuisine, and photos.

### Acceptance Criteria

- One canonical production URL is agreed.
- NAP details are consistent across metadata, page content, JSON-LD, footer/contact surfaces, and Google Business Profile.
- No stale legacy business contact details remain.

---

## 4. Phase 1 - Metadata Audit & Quick Fixes

Phase 1 is the first implementation phase. It should focus on current and new page metadata before adding larger content surfaces.

### Tasks

- Review metadata for all current pages:
  - `/`
  - `/menu`
  - `/about`
  - `/contact`
- Add or confirm dedicated home metadata.
- Ensure each page has:
  - Page-specific title
  - Page-specific description
  - Canonical URL
  - Open Graph title
  - Open Graph description
  - Open Graph image
  - Twitter card title
  - Twitter card description
  - Twitter image
- Update the shared metadata builder so subpages do not all inherit the same generic OG/Twitter copy.
- Add metadata support for all new pages planned in Phase 2:
  - `/faq` if created as its own route
  - `/articles`
  - `/articles/[slug]` or static article routes
- Add Google Search Console verification support if a verification token is available.
- Review whether `og-square.webp` should be referenced where useful.
- Keep metadata copy British English and aligned with the current brand voice.

### Recommended Metadata Direction

Use local-intent titles and descriptions first, then brand authority second.

Examples to refine during implementation:

- Home: authentic Persian restaurant in Manchester / Chorlton.
- Menu: Persian starters, charcoal grills, stews, rice, drinks, and desserts.
- About: Baba's Persian kitchen, family, tradition, Chorlton.
- Contact: address, opening hours, directions, booking, phone, email.
- Articles: Persian food guides, Baba story, dishes, and Chorlton context.
- FAQ: booking, dietary needs, halal, groups, takeaway, hours, and menu questions.

### Acceptance Criteria

- Every working page has accurate metadata.
- Shared links to each page show page-specific preview text.
- Canonical URLs use the agreed production domain.
- No page relies on stale or generic social preview copy unless intentionally shared.

---

## 5. Phase 2 - On-Page Content

This phase adds the visible content that search engines, answer engines, and AI systems can quote. Structured data should come after this content exists.

### 5.1 FAQ Content

Create 10 useful FAQs. Remove the parking question because the restaurant does not currently have parking information to publish.

#### FAQ Questions

1. Do I need to book a table at Baba Cafe & Grill?
2. Do you accept walk-ins?
3. What are Baba Cafe & Grill's opening hours?
4. Where is Baba Cafe & Grill located?
5. Is the food at Baba Cafe & Grill halal?
6. Do you offer vegetarian or gluten-free options?
7. What should I order on my first visit?
8. Do you offer takeaway or delivery?
9. Can I book for a large group or private event?
10. How can I contact the restaurant?

#### FAQ Placement

Preferred approach:

- Create a dedicated `/faq` page for crawlable, answer-focused content.
- Add a short FAQ preview or link from `/contact` if it fits the page flow.
- Keep answers visible on the page before adding `FAQPage` JSON-LD.

#### FAQ Writing Guidelines

- Use the exact question as the visible heading.
- Answer in 40-80 words where possible.
- Keep claims factual and owner-approved.
- Avoid publishing unsupported claims.
- Reuse data from `src/lib/data/hours.ts` for hours and contact answers where possible.
- Avoid adding details about parking until confirmed by the business.

### 5.2 Articles

Create an `/articles` page with 3 static articles for v1. Do not add seasonal or menu spotlight articles yet.

#### Initial Articles

1. **A First-Timer's Guide to Persian Food at Baba**
   - Purpose: Explain Persian dishes, ordering flow, and recommended first dishes.
   - SEO/AEO/GEO value: Helps answer broad discovery queries about Persian food in Manchester.

2. **Our Story: Persian Cooking in Chorlton**
   - Purpose: Expand the brand story beyond the About page.
   - SEO/AEO/GEO value: Strengthens local and entity context around Baba, Chorlton, Manchester, and Persian cooking.

3. **What's on the Grill: Saffron Kebabs and Slow-Cooked Khoresh**
   - Purpose: Highlight signature cooking styles and dish categories.
   - SEO/AEO/GEO value: Gives AI systems and search engines specific cuisine terms, dish names, and menu context.

#### Article Architecture

Preferred approach:

- Add a static `/articles` index page.
- Add individual static article pages if each article has enough body copy to deserve its own URL.
- Store article content in `src/lib/data/` to match the existing static content architecture.
- Keep all article metadata page-specific.

### Acceptance Criteria

- FAQ content is visible and useful without relying on structured data.
- `/articles` exists and links to the 3 static articles.
- All new pages have metadata.
- Internal links connect relevant surfaces: Home, Menu, About, Contact, FAQ, and Articles.

---

## 6. Phase 3 - Structured Data

Apply the best structured data approach after the visible content is in place.

### Current Baseline

The site already has root `Restaurant` JSON-LD.

### Recommended Additions

- Keep and refine `Restaurant` / `LocalBusiness` schema.
- Add `WebSite` schema at the root.
- Add `Organization` schema if it meaningfully complements the restaurant entity.
- Add `BreadcrumbList` schema for subpages.
- Add `FAQPage` schema for the FAQ page only after FAQ content is visible.
- Add `Menu`, `MenuSection`, and `MenuItem` schema for `/menu` using `src/lib/data/menu.ts`.
- Add `Article` or `BlogPosting` schema for individual article pages.

### Important Constraints

- Structured data must match visible page content.
- Do not add fake freshness, fake ratings, or unsupported claims.
- Avoid self-serving `Review` or `AggregateRating` schema from local testimonials.
- Keep price, address, hours, and contact details consistent with visible content and Google Business Profile.

### Acceptance Criteria

- JSON-LD validates in Google's Rich Results Test where applicable.
- Schema output is page-appropriate and not duplicated unnecessarily.
- Menu structured data is generated from the existing menu data source.
- FAQ structured data mirrors the visible FAQ exactly.

---

## 7. Phase 4 - Sitemap Tuning

The site already has `sitemap.ts`; this phase tunes it rather than replacing it.

### Tasks

- Ensure all working pages are included:
  - `/`
  - `/menu`
  - `/about`
  - `/contact`
  - `/faq` if created
  - `/articles`
  - All individual article pages
- Keep only real crawlable pages in the sitemap.
- Do not add hash URLs such as `/menu#cold-mezze`.
- Replace `new Date()` for every entry with meaningful `lastModified` values.
- Use appropriate `changeFrequency` and `priority` values.
- Submit the updated sitemap in Google Search Console after deployment.

### Recommended Sitemap Priority

- Home: `1.0`
- Menu: `0.9`
- Contact: `0.8`
- FAQ: `0.8`
- About: `0.7`
- Articles index: `0.7`
- Individual articles: `0.6`

### Acceptance Criteria

- `/sitemap.xml` includes every working page.
- Sitemap URLs use the agreed production domain.
- Article pages are mapped.
- `lastModified` reflects real content freshness where possible.

---

## 8. Phase 5 - Robots & Gatekeeping

The site already has `robots.ts`, and the current approach is appropriate for a public restaurant site.

### Tasks

- Confirm `/robots.txt` points to the production sitemap URL.
- Keep `allow: '/'` for public pages.
- Add disallow rules only if private, staging, draft, or admin routes are introduced.
- Confirm no new article or FAQ routes are accidentally blocked.

### Acceptance Criteria

- `/robots.txt` is valid.
- Sitemap URL is correct.
- Public pages remain crawlable.

---

## 9. Suggested Implementation Order

1. Complete Phase 0 foundation checks.
2. Implement Phase 1 metadata improvements.
3. Add Phase 2 FAQ content.
4. Add Phase 2 `/articles` and the 3 static articles.
5. Implement Phase 3 structured data.
6. Tune Phase 4 sitemap.
7. Re-check Phase 5 robots.
8. Run validation and deploy.
9. Submit sitemap in Google Search Console.
10. Refresh social preview caches if needed.

---

## 10. Validation Checklist

### Local Validation

- Run the production build.
- Check lint output.
- Visit every working page locally.
- Confirm page titles and descriptions in browser/devtools.
- Confirm canonical URLs.
- Confirm Open Graph and Twitter metadata.
- Confirm JSON-LD scripts render only where intended.
- Check `/sitemap.xml`.
- Check `/robots.txt`.

### External Validation

- Google Rich Results Test.
- Schema.org validator.
- Google Search Console URL inspection.
- Google Search Console sitemap submission.
- Facebook Sharing Debugger.
- LinkedIn Post Inspector.
- Twitter/X Card Validator where available.

---

## 11. Master Checklist

### Phase 0 - Foundation

yes please you can do phase 2 - [ ] Confirm production domain with owner / deployment provider.
- [x] Update `NEXT_PUBLIC_SITE_URL` if needed.
- [ ] Confirm public business name.
- [ ] Confirm address.
- [ ] Confirm phone number.
- [ ] Confirm public email.
- [ ] Confirm opening hours.
- [ ] Confirm Instagram URL.
- [ ] Confirm Google Search Console access.
- [ ] Confirm Google Business Profile consistency.

### Phase 1 - Metadata

- [x] Audit metadata on `/`.
- [x] Audit metadata on `/menu`.
- [x] Audit metadata on `/about`.
- [x] Audit metadata on `/contact`.
- [x] Add or confirm dedicated home metadata.
- [x] Make Open Graph metadata page-specific.
- [x] Make Twitter metadata page-specific.
- [x] Add metadata plan for `/faq`.
- [x] Add metadata plan for `/articles`.
- [x] Add metadata plan for individual article pages.
- [x] Add Google Search Console verification support if token is available.
- [x] Confirm production canonical URLs in code.

### Phase 2 - FAQ

- [x] Create FAQ content source.
- [x] Add 10 approved FAQ questions.
- [x] Draft owner-approved answers.
- [x] Create `/faq` page if approved.
- [x] Link FAQ from relevant pages.
- [x] Ensure FAQ content is visible and crawlable.

### Phase 2 - Articles

- [x] Create articles content source.
- [x] Create `/articles` page.
- [x] Create article: First-Timer's Guide to Persian Food at Baba.
- [x] Create article: Our Story - Persian Cooking in Chorlton.
- [x] Create article: What's on the Grill - Saffron Kebabs and Slow-Cooked Khoresh.
- [x] Add metadata for articles index.
- [x] Add metadata for individual article pages.
- [x] Add internal links from related pages.

### Phase 3 - Structured Data

- [x] Review existing `Restaurant` JSON-LD.
- [x] Add or refine `WebSite` schema.
- [x] Add or refine `Organization` schema if appropriate.
- [x] Add `BreadcrumbList` schema for subpages.
- [x] Add `FAQPage` schema after FAQ page exists.
- [x] Add `Menu` schema using existing menu data.
- [x] Add `Article` or `BlogPosting` schema for article pages.
- [ ] Validate structured data externally.

### Phase 4 - Sitemap

- [x] Add `/faq` if created.
- [x] Add `/articles`.
- [x] Add all individual article pages.
- [x] Keep `/`, `/menu`, `/about`, and `/contact`.
- [x] Remove fake always-current `lastModified` values.
- [x] Set appropriate priorities.
- [x] Set appropriate change frequencies.
- [x] Validate `/sitemap.xml`.

### Phase 5 - Robots

- [x] Confirm `/robots.txt` allows public pages.
- [x] Confirm `/robots.txt` points to the production sitemap.
- [x] Confirm no new pages are blocked.

### Launch & Monitoring

- [ ] Run production build.
- [ ] Run lint.
- [ ] Validate all routes.
- [ ] Validate metadata.
- [ ] Validate JSON-LD.
- [ ] Submit sitemap in Google Search Console.
- [ ] Request indexing for priority pages.
- [ ] Refresh social preview caches.
- [ ] Monitor Search Console coverage and enhancement reports.

---

## 12. Open Questions

- What is the final production domain?
- Should `/faq` be a standalone page, or should FAQ live on Contact with a smaller preview?
- Should each article get its own URL immediately, or should v1 ship as one `/articles` page with article sections?
- Is the current public email correct?
- Is the restaurant halal, and if so, what exact wording is owner-approved?
- Does Baba currently offer takeaway or delivery?
- What booking method should FAQ answers point to: modal, phone, email, or external system?
- Are group/private bookings currently accepted?

---

## 13. Notes

- Do not add unsupported claims for parking, halal status, delivery, or private events without owner approval.
- Do not add `Review` or `AggregateRating` schema unless there is a compliant, verified source.
- Keep future content static unless a CMS becomes necessary.
- The highest-impact implementation path is metadata fixes, FAQ, menu structured data, article content, then sitemap tuning.
