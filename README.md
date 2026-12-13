# faith-adeboye-portfolio

Personal site for Faith Adeboye, GTM and automation engineer. Built with Astro, deployed to
`faith-adeboye.surge.sh`.

## Pages

| Route | What it holds |
|---|---|
| `/` | Hero, seven video cuts, case study grid, automations teaser, contact |
| `/resume/` | Resume as a page, with a one-page PDF download |
| `/cases/` | Four case studies: Simia, CarSolve, Pre-score, LendLoop |
| `/automations/` | 86 workflow captures, filtered by Make.com, n8n, Zapier and Taskmagic |
| `/about/` | Short intro |
| `/contact/` | Email, WhatsApp, LinkedIn, Upwork, GitHub |

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # static output to dist/
npm run preview  # preview the build
```

## Deploy

The site is published to Surge from `dist/`:

```bash
npm run build
surge dist faith-adeboye.surge.sh
```

## Content

- Case studies live in `src/data/cases.ts`.
- The automations library is generated into `src/data/automations.ts` and its images live in
  `public/automations/`.
- The resume PDF is `public/work/Resume_Faith_Adeboye.pdf` and is linked from `/resume/`.

## Notes

No environment variables and no secrets are required to build this site. The contact address is
`afd.faithdavid@gmail.com`.
