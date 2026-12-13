/**
 * Small pointer parallax for the contact desk scene.
 *
 * It is decorative, fine-pointer only, and disabled under reduced motion.
 * The transform stays within a few degrees so the illustration keeps its
 * isometric read instead of wobbling.
 */
const wrap = document.querySelector<HTMLElement>("[data-desk]");

if (wrap) {
  const inner = wrap.querySelector<HTMLElement>(".desk-inner");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (inner && finePointer && !reduce) {
    let raf = 0;
    let tiltX = 0;
    let tiltY = 0;

    const apply = () => {
      raf = 0;
      inner.style.setProperty("--desk-x", `${tiltX.toFixed(2)}deg`);
      inner.style.setProperty("--desk-y", `${tiltY.toFixed(2)}deg`);
    };

    wrap.addEventListener(
      "pointermove",
      (event) => {
        const rect = wrap.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        tiltY = px * 7;
        tiltX = -py * 5;
        if (!raf) raf = requestAnimationFrame(apply);
      },
      { passive: true },
    );

    wrap.addEventListener("pointerleave", () => {
      tiltX = 0;
      tiltY = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }
}
