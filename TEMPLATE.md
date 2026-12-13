# astro-portfolio

Bold, creative, expressive site template for studios, personal brands, and creative agencies.

## Feel

- Heavy display type, oversized headlines, strong editorial grid.
- A single accent color that pops against a neutral canvas.
- Restrained motion: fade and rise on scroll, hover states, maybe one ASCII accent.
- Gallery-first, image-led pages with generous whitespace.

## Structure

This template shares the exact base of `astro-marketing` (same `package.json`, config, Layout,
global.css tokens, gitignore). Copy `astro-marketing` first, then replace `src/pages/index.astro`
with the expressive index below and adapt the palette in `global.css`.

## What changes from astro-marketing

| File | Change |
|---|---|
| `global.css` | Bigger type scale, bolder display family, one loud accent |
| `index.astro` | Oversized hero, image-led project grid, editorial journal strip |
| `Navbar.astro` | Wordmark style logo, fewer links, larger type |
| `Footer.astro` | Minimal single-line footer |

## Example hero pattern

Use an oversized statement headline that fills the first screen, with the wordmark in the nav.
Let the next section lead with a full-width project image. ASCII animation fits well here as a
loading or hero accent because the brand is creative and technical audiences respond to it. See the
`ascii-animation` skill.

## Rules that still apply

Every page: one H1, meta description, sized lazy-loaded images, mobile first, contrast 4.5 to 1,
prefers-reduced-motion respected, no fake facts, no placeholders at ship time.