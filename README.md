# chriswray.dev

Personal site for Christopher Wray — Astro 7, Keystatic, Markdoc, Netlify.

## Develop

```bash
npm install
npm run dev
```

- Site: http://localhost:4321
- Keystatic admin: http://localhost:4321/keystatic

## Build

```bash
npm run build
npm run preview
```

## Content

Keystatic collections and singletons live under `content/`:

- `content/projects/*` — case studies
- `content/posts/*` — posts, listed newest first at `/posts`
- `content/settings/{site,header,footer}.yaml`
- `content/home.yaml`, `content/about.mdoc`, `content/contact.yaml`

The local admin edits files on disk. The admin on the live site commits to GitHub and
needs a one-time setup: see [docs/keystatic-github.md](docs/keystatic-github.md).

## Deploy

Netlify build settings are in `netlify.toml`. Do not point DNS until cutover is approved.
