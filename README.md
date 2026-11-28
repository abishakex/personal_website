# Abishek Saravanakumar — Personal Writing & Archive

https://abishakex.github.io/personal_website


An editorial personal blog and curated shelf covering **Software Engineering**, **Leadership**, **Reads**, and **Movies**. Built with React, TypeScript, Vite, and Markdown-backed content.

## Aesthetic System

- **Light Mode (Warm Editorial Craft):** Warm archival paper (`#FAF9F5`), alabaster cards (`#F2EFE9`), terracotta accent (`#C96442`), `Newsreader` + `Inter` + `JetBrains Mono`.
- **Dark Mode (Dark Academia Study):** Deep walnut espresso (`#141210`), study leather surfaces (`#1C1916`), aged parchment (`#EDE6D8`), warm candlelight brass accent (`#D98A56`).

## Architecture (Agent-Friendly)

- `src/content/site.ts` — Personal bio, positioning, links, and GitHub CMS target (`abishakex/personal_website`).
- `src/content/posts/*.md` — Published essays & reviews (bundled statically for zero-latency public reading).
- `src/content/drafts/*.md` — Private drafts (never bundled into the public build; only accessible inside `/admin`).
- `src/content/shelf.json` — Books & Cinema shelf log.
- `src/lib/frontmatter.ts` — Zero-dependency YAML frontmatter parser & serializer.
- `src/lib/cms.ts` — Unified CMS adapter supporting both **Local Dev Disk Mode** (`vite-plugin-local-cms.ts`) and **Production GitHub API Mode** (authenticates strictly as `abishakex` and commits directly to `main`).

## Commands

```bash
npm install
npm run dev        # Public site + local CMS API for /admin
npm run typecheck  # Strict TypeScript check
npm run build      # Production build to dist/
npm run deploy     # Push dist/ to gh-pages branch
```

## Private Admin Panel (`/#/admin`)

- **Locally (`npm run dev`):** Open `/#/admin` and unlock **Local Studio** to write, preview, save drafts, publish to `src/content/posts/`, or edit the reading/watching shelf directly on disk.
- **In Production:** Open `/#/admin` and sign in with a GitHub Fine-Grained Personal Access Token (scoped to Contents: Read & Write on `abishakex/personal_website`). The app verifies your GitHub identity matches `abishakex` before unlocking drafts and commits changes directly to `main`, triggering `.github/workflows/deploy.yml`.
