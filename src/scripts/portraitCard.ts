/**
 * Pointer tilt and sheen for the portrait card. Fine pointers only, off under
 * reduced motion. Angles stay small so the photo still reads straight.
 */
const stage = document.querySelector<HTMLElement>("[data-portrait-stage]");

if (stage) {
  const card = stage.querySelector<HTMLElement>("[data-portrait-card]");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (card && finePointer && !reduce) {
    let raf = 0;
    let tiltX = 0;
    let tiltY = 0;

    const apply = () => {
      raf = 0;
      card.style.setProperty("--rx", `${tiltX.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${tiltY.toFixed(2)}deg`);
    };

    stage.addEventListener(
      "pointermove",
      (event) => {
        const rect = stage.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        tiltY = px * 9;
        tiltX = -py * 7;
        card.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
        if (!raf) raf = requestAnimationFrame(apply);
      },
      { passive: true },
    );

    stage.addEventListener("pointerleave", () => {
      tiltX = 0;
      tiltY = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }
}
