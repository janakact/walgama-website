# Walgama Ayurveda website

Source of https://walgamaayurveda.com. Static site built with [Astro](https://astro.build),
styled with [Tailwind CSS](https://tailwindcss.com) + [daisyUI](https://daisyui.com), content
edited in the browser with [Sveltia CMS](https://sveltiacms.app). Hosted on GitHub Pages.

See [MIGRATION.md](MIGRATION.md) for how the site was moved off the old Gatsby version.

## Editing content (no programming needed)

1. Open https://walgamaayurveda.com/admin/
2. Click **Sign In Using Access Token** and paste the token you were given (only needed once per browser).
3. Pick what to change in the left menu:
   - **Home carousel** – the big pictures at the top of the home page
   - **Product categories** and **Products**
   - **Pages** – About us, Services
   - **Settings** – phone number, address, social links
4. Click **Save**. The website updates itself in about 2 minutes.

Tips:
- Type Sinhala normally (Unicode, e.g. with the Google or Windows Sinhala keyboard).
  The old FM-font style of typing is no longer needed.
- Photos can be uploaded straight from a phone; they are shrunk automatically.
- "Order" numbers control the order things appear in; lower numbers come first.

### Creating the editor's access token (site owner)

GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token:
- Repository access: only this repository
- Permissions: **Contents: Read and write** (Metadata read is added automatically)

The editor needs a GitHub account with write access to the repository. To replace tokens
with a "Sign in with GitHub" button, deploy [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth)
on Cloudflare Workers and set `backend.base_url` in `public/admin/config.yml`.

## Development

Requires Node 22.12+.

```sh
npm install
npm run dev       # http://localhost:4321  (CMS: http://localhost:4321/admin/index.html)
npm run build     # outputs to dist/
npm run check     # type-check
```

| Path | What |
| --- | --- |
| `src/content/` | All site content as YAML (edited by the CMS) |
| `src/content.config.ts` | Content schema; keep in sync with `public/admin/config.yml` |
| `src/assets/uploads/` | Content images (optimised to WebP/AVIF at build time) |
| `src/components/`, `src/pages/` | Templates |
| `src/styles/global.css` | Tailwind + daisyUI brand theme |
| `public/admin/` | Sveltia CMS |
| `scripts/` | One-off migration from the old site, incl. the FM-font → Unicode Sinhala converter |

Pushing to `main` builds and deploys via `.github/workflows/deploy.yml`.
