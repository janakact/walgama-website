# Walgama website: Gatsby → Astro + Sveltia CMS

This document covers moving https://walgamaayurveda.com off the old Gatsby 2 site
([janakact/walgama-website](https://github.com/janakact/walgama-website)). The new site is a
static Astro site that non-technical staff can edit in the browser.

## Goals

- A modern stack that builds on current Node (Astro, Tailwind CSS + daisyUI), with very little client-side JavaScript.
- Staff with no programming knowledge can edit content in a browser at `/admin`. There is no
  backend to host: edits are committed to GitHub, and GitHub Actions rebuilds and deploys the site.
- Sinhala text in real Unicode, so it can be searched, copied and read by screen readers.
- Small, optimised images.
- Mobile-first layout.
- Keep the existing URLs and the `walgamaayurveda.com` domain.

## Decisions

| Topic | Decision |
| --- | --- |
| Repository | Same repo, `janakact/walgama-website`, on a new `main` branch with its own history (no 400 MB Gatsby history). `main` is the default branch. The old `master` (Gatsby source) and `gh-pages` (old build) branches are kept as an archive and fallback. |
| Framework | Astro with static output. |
| UI | Tailwind CSS 4 + daisyUI 5 with a custom "walgama" theme (herbal green and gold). Components used: navbar, drawer (mobile menu), carousel (swipeable), card, breadcrumbs, badge, collapse, fieldset/input, footer. |
| CMS | [Sveltia CMS](https://sveltiacms.app) v5, served from `/admin`, with the GitHub backend. |
| Content | Astro content collections stored as YAML under `src/content/`, validated by a Zod schema at build time. |
| Sinhala | Converted from the legacy FM-Bindumathi encoding to Unicode; displayed in Noto Sans Sinhala. |
| Images | Only images the content uses were copied, resized (≤ 2400 px for slides, ≤ 1200 px for products) and PNGs converted to WebP: 276 MB → 3.8 MB. Astro generates responsive WebP at build time. The CMS converts uploads to WebP ≤ 2000 px in the browser. |
| Contact form | Kept on Formspree (`formspree.io/f/mqkqjroz`). |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `main`. |

## Content model

```
src/content/
  slides/*.yml           # carousel: order, title, subtitle (Sinhala), image
  categories/<slug>.yml  # order, name, nameSinhala, image (optional; falls back to first product)
  products/<slug>.yml    # order, name, nameSinhala, category, image, descriptionSinhala,
                         # bestFor, ingredients, suggestedUse, packSizes[], darazLink
  pages/about.yml        # about text, founder image, objective, vision, achievements[]
  pages/services.yml     # services text + images[]
  settings/site.yml      # company name, address, phone, WhatsApp, social links, Formspree id
src/assets/uploads/      # every content image; YAML refers to them as ../../assets/uploads/x
```

## URLs

These match the old site. All 35 category and product URLs were checked against the live site.

- `/`: home page with the carousel, product categories, about, services and contact sections
- `/category/<slug>/`, `/product/<slug>/`
- `/about/`, `/services/`, `/contact/`
- `/admin/`: the CMS (new)
- `/sitemap-index.xml` (new)

## What changed for visitors

- Mobile: a slide-in menu, a carousel you can swipe, two-column product grids, a floating WhatsApp
  button, and a "Call" button in the menu.
- Product pages: buttons for "Buy on Daraz" and "Order on WhatsApp" (with a pre-filled message),
  collapsible detail sections, a "More from this category" list, and a category switcher on category pages.
- SEO: real page titles and descriptions, Open Graph images (product photos on product pages),
  a canonical URL and a sitemap. The old site had an empty `<title>`.
- Text that was hidden until the FM font loaded is now visible immediately.

## Steps

1. Write this plan.
2. Scaffold the Astro project.
3. Write a converter from FM-Bindumathi to Unicode Sinhala (`scripts/fm-to-unicode.mjs`).
4. Migrate `data.json` into content collection files and copy and resize the images (`scripts/migrate-content.mjs`).
5. Build the pages: home sections, category, product, about, services, contact and 404.
6. SEO: titles, descriptions, Open Graph tags, sitemap and favicon.
7. Add Sveltia CMS (`public/admin/index.html` and `config.yml`).
8. Add a GitHub Actions workflow that builds and deploys to Pages, plus a `CNAME` file.
9. Verify the result.
10. Owner steps (see below).

## Current status

_Last updated 2026-12-09._

- [x] 1. Plan written
- [x] 2. Astro 7 scaffold; Tailwind 4 + daisyUI 5 theme
- [x] 3. Sinhala converter: every glyph mapping was checked against the old font. All 72 Sinhala
      fields were rendered side by side (old FM font vs. Unicode with Noto) and compared by eye;
      they match.
- [x] 4. Content migrated: 5 slides, 9 categories, 26 products, the About and Services pages,
      settings, and 40 images
- [x] 5. Pages built (40 pages); screenshots reviewed on desktop (1280 px) and phone (390 px)
- [x] 6. SEO
- [x] 7. Sveltia CMS: `config.yml` validates against Sveltia's JSON schema, and the CMS login
      screen loads with it
- [x] 8. Deploy workflow and `public/CNAME`
- [~] 9. Verification: `astro check` reports 0 errors and `astro build` succeeds. Not yet verified:
      an actual CMS edit and save (this needs a login; see owner steps). In particular, confirm that an
      uploaded image is saved as `../../assets/uploads/<file>`.
- [~] 10. Owner steps: pushed and deployed; CMS sign-in and a test edit remain

## Owner steps (not done automatically)

1. ~~Choose the repo~~: same repo, `main` branch.
2. ~~Push, make `main` the default branch, set Pages source to GitHub Actions~~ (done 2026-12-09).
   To roll back to the old site: Settings → Pages → Source → "Deploy from a branch" → `gh-pages`.
3. Test the CMS at https://walgamaayurveda.com/admin/: edit a product, change its picture, save, and
   check the site updates about 2 minutes later. Locally you can use "Work with Local Repository" in
   Chrome or Edge (`npm run dev`, then open `/admin/index.html`).
4. Create a fine-grained token for the editor (see README). Optionally set up
   [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) for "Sign in with GitHub". Without
   it, that button will not work on GitHub Pages; "Sign In Using Access Token" does work.
5. Send a test message through the contact form. The form now posts to `formspree.io/f/mqkqjroz`
   instead of the legacy `formspree.io/mqkqjroz`; both endpoints exist.

## Content issues to review (carried over from the old site)

- All Daraz links point to the brand page, not to the individual product.
- Some Sinhala text contains typos from the original typing, kept as-is. For example, the
  Jeewashakthi description has "3ට-6ට" where "3g-6g" (grams) was meant, and a few words use
  ඨ where ට is expected.
- The "Other" category has no Sinhala name.
- The English text has typos (e.g. "Repllent", "Viniger", "methord"). These can now be fixed in the CMS.
- Keep the old `gh-pages` branch until the new site has run for a while; it is the rollback.
