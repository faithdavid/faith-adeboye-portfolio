/**
 * Tracks the pointer across display headings so the accent fill follows the
 * cursor. The radius and the fallback to the base colour are pure CSS.
 */
const headings = document.querySelectorAll<HTMLElement>(
  ".display, .section-title, .case-hero-title, .case-index-title-main, .about-video-title",
);

headings.forEach((heading) => {
  heading.addEventListener(
    "pointermove",
    (event) => {
      const rect = heading.getBoundingClientRect();
      heading.style.setProperty("--fluid-x", `${event.clientX - rect.left}px`);
      heading.style.setProperty("--fluid-y", `${event.clientY - rect.top}px`);
    },
    { passive: true },
  );
});
