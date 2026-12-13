# Deployment Runbook

Status: not deployed. Fill in the table, then run the steps in order, or just run the script.

## The short way

```bash
# 1. check the quality gate only, changes nothing
~/.config/opencode/lib/ship.sh . --name <repo-name> --dry-run

# 2. build, stage the files, then stop so you can review them
~/.config/opencode/lib/ship.sh . --name <repo-name>

# 3. commit, push to a private repo, deploy, print the live URL
~/.config/opencode/lib/ship.sh . --name <repo-name> --yes
```

The script refuses to ship a project that still contains `EDIT:` placeholders or unresolved
`{{TOKEN}}` markers. That is the point: the quality bar in `WEB_APP_BUILDER.md` is enforced
mechanically instead of by good intentions.

Exit codes: `0` shipped, `2` staged for review, `3` pushed but Cloudflare is not logged in.

## Prerequisites

| Tool | Needed for | Status check |
|---|---|---|
| `gh` | private GitHub repo | `gh auth status` |
| `wrangler` | Cloudflare Pages | `npx wrangler whoami` |

`gh` is already authenticated on this machine. `wrangler` is **not**. One of these is needed once:

```bash
npx wrangler login                              # opens a browser
export CLOUDFLARE_API_TOKEN=<token>             # or a token, better for repeat runs
```

If wrangler is not authenticated the script still pushes to GitHub, then stops with exit 3 and
tells you. It never prints a live URL it did not verify.

## Stack and accounts

| Layer | Value |
|---|---|
| Hosting | Cloudflare Pages |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node | 22.12 or newer |
| Repo | `<repo-name>` (private) |
| Domain | `<site-url>` |

Astro builds a static site, so `dist` is uploaded as-is. No adapter, no server, no SSR.

## 1. Build and verify locally

```bash
npm install
npm run build
npx serve dist -l 4322      # then check every route returns 200
```

Routes to check: `/`, `/about`, `/contact`.

## 2. Create the Pages project

```bash
npx wrangler pages project create <repo-name>
```

Build settings in the Cloudflare dashboard: command `npm run build`, output `dist`.

## 3. Environment variables

Set these in the Pages dashboard for both production and preview. They are **not** committed,
because `.env` is gitignored.

| Variable | Needed when |
|---|---|
| `PUBLIC_SUPABASE_URL` | the contact form is wired to Supabase |
| `PUBLIC_SUPABASE_ANON_KEY` | same |

Without them `src/lib/supabase.ts` exports `null` and the form short-circuits. The form will
appear to succeed while doing nothing. That is a real failure mode: either set the variables or
delete the form block from `contact.astro`.

Never use a service-role key in a `PUBLIC_` variable. Anything prefixed `PUBLIC_` ships to the
browser.

## 4. Deploy

```bash
npx wrangler pages deploy dist --project-name=<repo-name> --branch=main
```

Or let the script do it. The first deploy gives a `*.pages.dev` URL.

## 5. Domain

1. Add the custom domain in the Cloudflare Pages dashboard.
2. If the zone is on Cloudflare, the apex needs a CNAME to the `pages.dev` host. Cloudflare
   flattens this automatically for zones it hosts.
3. Confirm the certificate issued and the domain shows green before telling anyone the site is
   live.

## 6. Deployment record

Fill this in after the first successful deploy, and keep it in the repo.

```markdown
# Deployment record
- Live URL:
- Repo:
- Pages project:
- Domain:
- Deployed: <date>
- Stack: Astro 7 + Tailwind 4, static
- Routes: /, /about, /contact
- Secrets: PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY (set in Pages, not in git)
- To update: edit locally, then ship.sh <dir> --name <repo-name> --yes
```

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Every route 404s except `/` | Missing SPA fallback | not applicable here, Astro is MPA. If you added a router, add `_redirects` |
| Form does nothing | Supabase env vars unset | set them in the Pages dashboard |
| Build fails on Node version | Pages defaults to Node 18 | set Node 22.12+ in project settings |
| Blank sections on scroll | a JS reveal that never fires | this template uses `animation-timeline: view()`, content is visible by default |
