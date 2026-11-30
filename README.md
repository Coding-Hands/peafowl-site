# peafowl-site

The landing page for [Peafowl](https://github.com/Coding-Hands/Peafowl), the
open-source, local-first API client that keeps your collections in Git.

A static [Astro](https://astro.build/) site with no client framework, no
analytics and no third-party requests. Fonts are self-hosted.

## Develop

Needs Node.js 22.12+ and pnpm 10.

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # type-check, then build to dist/
pnpm preview    # serve dist/
```

## Pre-launch and launch mode

The Peafowl repository is private until launch, so the site has two modes,
switched by one environment variable:

| | `PEAFOWL_LAUNCHED` unset or `false` | `PEAFOWL_LAUNCHED=true` |
| --- | --- | --- |
| Hero and nav button | "Send a request below" / "Try the demo" | "Download for {your OS}" |
| Download section | "Launching soon", installer types shown, buttons disabled | Direct links to the latest release's installers, with sizes |
| Version | `fallbackVersion` in `src/site.config.ts` | Latest GitHub release, looked up at build time |
| GitHub links, docs, stars | Hidden | Shown |
| Sample workspace clone URL | "At launch" | Copy button |

Everything that changes at launch lives in [`src/site.config.ts`](src/site.config.ts).

### Launch-day checklist

1. Make `Coding-Hands/Peafowl` (and `Coding-Hands/sample-workspace`) public.
2. Publish the release on GitHub (the release workflow leaves it as a draft).
3. In the hosting dashboard, set `PEAFOWL_LAUNCHED=true` and redeploy.
4. Check the download buttons point at real installer files.

`GITHUB_TOKEN` is optional: set it if builds hit GitHub's anonymous rate
limit. A fine-grained token with no extra permissions is enough for a public
repo. If the lookup fails, the build still succeeds and links to the
releases page instead.

## Deploy (Cloudflare Pages)

GitHub Pages can't publish from a private repo on the Free plan, so the site
is built and hosted by Cloudflare Pages (Netlify works the same way).

- **Framework preset:** Astro
- **Build command:** `pnpm build`
- **Output directory:** `dist`
- **Environment variables:** `PEAFOWL_LAUNCHED`, optionally `GITHUB_TOKEN`
- **Node version:** from `.node-version`

`public/_headers` sets security headers and long-lived caching for hashed
assets. `404.html` is served automatically for unknown paths.

### Rebuild when Peafowl ships a release

Create a deploy hook in Cloudflare Pages, store its URL as the
`SITE_DEPLOY_HOOK` secret in the Peafowl repo, and add this workflow there
(`.github/workflows/site.yml`). It runs when a release is published, not
when the draft is created, so the site picks up the new version as soon as
it's live:

```yaml
name: Rebuild website
on:
  release:
    types: [published]
jobs:
  rebuild:
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "${{ secrets.SITE_DEPLOY_HOOK }}"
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
├── site.config.ts          # launch flag, repo, version fallback, URLs
├── lib/
│   ├── release.ts          # build-time GitHub release lookup
│   ├── highlight.ts        # tiny JSON highlighter for the demos
│   └── curl.ts             # cURL parser for the import demo
├── components/             # one file per section, each with its own script
├── layouts/Base.astro      # head, meta, theme bootstrap
├── scripts/global.ts       # scroll reveals, theme switching, copy buttons
└── pages/                  # index, 404, robots.txt, sitemap.xml
```

Every demo runs entirely in the browser. Nothing is sent anywhere.
