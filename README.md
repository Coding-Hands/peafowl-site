# peafowl-site

The landing page for [Peafowl](https://github.com/Coding-Hands/Peafowl), the
open-source, local-first API client that keeps your collections in Git.

A static [Astro](https://astro.build/) site with no client framework. Fonts
are self-hosted; the only outside requests are the GitHub API call for the
star count and, when enabled, Microsoft Clarity.

## Develop

Needs Node.js 22.12+ and pnpm 10.

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # type-check, then build to dist/
pnpm preview    # serve dist/
```

## Release data and GitHub stars

- **Version and download links** come from the latest GitHub release,
  looked up once at build time. If GitHub can't be reached, or the repo
  isn't public yet, the build still succeeds: it shows `fallbackVersion`
  from [`src/site.config.ts`](src/site.config.ts) and links to the releases
  page instead of the installer files.
- **Star count** (header and open-source section) is rendered at build time
  and refreshed in the visitor's browser from the GitHub API, cached for an
  hour per visitor. Until the repo is public, the GitHub button shows
  without a count.

The deploy workflow passes its own `GITHUB_TOKEN` to the build, so the
release lookup isn't rate-limited. For local builds it's optional.

### Launch-day checklist

The site and the repo go public together:

1. Make `Coding-Hands/Peafowl` and `Coding-Hands/sample-workspace` public.
2. Publish the release on GitHub (the release workflow leaves it as a draft).
3. Run the **Deploy to GitHub Pages** workflow (or push to `main`) so the
   download buttons link straight to the installer files.
4. Check that the download buttons and the star count work.

## Analytics (Microsoft Clarity)

Set `clarityId` in [`src/site.config.ts`](src/site.config.ts) to the project
ID from the Clarity dashboard. Leave it empty to turn Clarity off. It only
loads in production builds, so `pnpm dev` is never recorded.

- The ID also controls the Clarity hosts in the content security policy and
  the footer's disclosure line, so they can't drift apart.
- Clarity sets cookies without a banner. For visitors in the EEA, UK and
  Switzerland it runs without cookies, because the site sends no consent
  signal.
- Demos that repeat what visitors type carry `data-clarity-mask="True"`.
  Give any new demo that does so the same attribute.

## Deploy (GitHub Pages)

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds the
site and publishes it to GitHub Pages. It runs on every push to `main`, once
a day (so the version, download links and star count stay current), on
demand from the Actions tab, and when Peafowl sends a `peafowl-release`
dispatch. Actions minutes are free for public repos.

One-time setup, in **Settings → Pages**:

1. Set **Source** to **GitHub Actions**.
2. Optionally set a **Custom domain** (for example `peafowl.dev`) and turn
   on **Enforce HTTPS**.

The build reads the site's address from the Pages settings, so it works
both on a custom domain and at `https://coding-hands.github.io/peafowl-site/`.
Locally it defaults to `https://peafowl.dev`; set `SITE_URL` and
`BASE_PATH` to build for another address.

GitHub Pages can't send custom response headers, so the content security
policy is a `<meta>` tag in [`src/layouts/Base.astro`](src/layouts/Base.astro).
`404.html` is served automatically for unknown paths.

### Rebuild when Peafowl ships a release

The daily build picks up new releases within a day. To update right away,
add this workflow to the Peafowl repo (`.github/workflows/site.yml`) with a
`SITE_DISPATCH_TOKEN` secret: a fine-grained token for
`Coding-Hands/peafowl-site` with **Contents: read and write**.

```yaml
name: Rebuild website
on:
  release:
    types: [published]
jobs:
  rebuild:
    runs-on: ubuntu-latest
    steps:
      - run: >
          curl -fsS -X POST
          -H "Authorization: Bearer ${{ secrets.SITE_DISPATCH_TOKEN }}"
          -H "Accept: application/vnd.github+json"
          https://api.github.com/repos/Coding-Hands/peafowl-site/dispatches
          -d '{"event_type":"peafowl-release"}'
```

## Assets

- `src/components/Mascot.astro`: the mascot, drawn as inline SVG in three
  poses (`focused`, `cool`, `wink`). It blinks, sways its tail, twinkles,
  and its eyes follow the pointer; all motion stops under
  `prefers-reduced-motion`. Colours come from the Peafowl mark.
- `public/og.png`: the 1200×630 social preview (uses the `cool` pose).
  Re-export it if the mascot or tagline changes.
- `public/favicon.svg`: the Peafowl mark from `Peafowl/assets/brand`.

## Structure

```text
src/
├── site.config.ts          # repo, URLs, version fallback
├── lib/
│   ├── release.ts          # build-time GitHub release lookup
│   ├── stars.ts            # GitHub star count (browser, cached)
│   ├── highlight.ts        # tiny JSON highlighter for the demos
│   └── curl.ts             # cURL parser for the import demo
├── components/             # one file per section, each with its own script
├── layouts/Base.astro      # head, meta, theme bootstrap
├── scripts/global.ts       # scroll reveals, theme switching, copy buttons
└── pages/                  # index, 404, robots.txt, sitemap.xml
```

Every demo runs entirely in the browser; no request is sent.
