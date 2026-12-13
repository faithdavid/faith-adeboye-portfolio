/**
 * Pointer tilt for the hero badge. Fine pointers only, off under reduced
 * motion. The angles stay small so the plate reads as a solid object.
 */
const badge = document.querySelector<HTMLElement>("[data-hero-badge]");

if (badge) {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (finePointer && !reduce) {
    let raf = 0;
    let tiltX = 0;
    let tiltY = 0;

    const apply = () => {
      raf = 0;
      badge.style.setProperty("--badge-x", `${tiltX.toFixed(2)}deg`);
      badge.style.setProperty("--badge-y", `${tiltY.toFixed(2)}deg`);
    };

    badge.addEventListener(
      "pointermove",
      (event) => {
        const rect = badge.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        tiltY = px * 8;
        tiltX = -py * 6;
        badge.style.setProperty("--badge-mx", `${((px + 0.5) * 100).toFixed(1)}%`);
        badge.style.setProperty("--badge-my", `${((py + 0.5) * 100).toFixed(1)}%`);
        if (!raf) raf = requestAnimationFrame(apply);
      },
      { passive: true },
    );

    badge.addEventListener("pointerleave", () => {
      tiltX = 0;
      tiltY = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }
}
