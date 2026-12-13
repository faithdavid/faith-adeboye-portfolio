/**
 * 3D tilt and sheen for the case study cards.
 *
 * Behaviour mirrors the reference build: a 7 / -11 degree resting tilt, a
 * -8 to +8 degree X tilt and -10 to +10 degree Y tilt on pointer move, and a
 * radial sheen that follows the pointer. Touch uses pointer capture and
 * `touch-action: pan-y` so vertical scroll is never hijacked.
 *
 * All pass/fail decisions here are visual, never blocking navigation.
 */

const CARD_SELECTOR = "[data-card3d]";
const STAGE_SELECTOR = "[data-card3d-stage]";

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarseQuery = window.matchMedia("(pointer: coarse)");
const wideQuery = window.matchMedia("(min-width: 900px)");

const cards = Array.from(document.querySelectorAll<HTMLElement>(CARD_SELECTOR));
const stages = Array.from(document.querySelectorAll<HTMLElement>(STAGE_SELECTOR));

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function resetCard(card: HTMLElement): void {
  card.classList.remove("is-tilting");
  card.style.removeProperty("transform");
  card.style.setProperty("--mx", "50%");
  card.style.setProperty("--my", "50%");
}

function resetAll(): void {
  cards.forEach(resetCard);
}

function tiltCard(card: HTMLElement, event: PointerEvent): void {
  const rect = card.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  // 0 to 1 across the card, clamped so capture outside the box stays sane.
  const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);

  const rotateX = (0.5 - y) * 16;
  const rotateY = (x - 0.5) * 20;

  card.classList.add("is-tilting");
  card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.03)`;
  card.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
  card.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
}

/**
 * Idle float is the only continuous motion. It stays off for reduced motion,
 * for narrow screens, and for fine pointers so desktop stays still.
 */
function syncIdle(): void {
  const idle =
    coarseQuery.matches && wideQuery.matches && !motionQuery.matches;

  stages.forEach((stage) => {
    stage.classList.toggle("is-idle", idle);
  });
}

for (const card of cards) {
  let activePointer: number | null = null;
  let startX = 0;
  let startY = 0;
  let captured = false;

  card.addEventListener("pointerenter", (event) => {
    if (motionQuery.matches || event.pointerType === "touch") return;
    tiltCard(card, event);
  });

  card.addEventListener("pointermove", (event) => {
    if (motionQuery.matches) return;

    if (event.pointerType === "touch") {
      if (activePointer !== event.pointerId) return;

      // Capture only once the gesture is clearly a drag, so a tap still
      // reaches the link underneath the card.
      if (!captured) {
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.hypot(dx, dy) >= 8) {
          captured = true;
          try {
            card.setPointerCapture(event.pointerId);
          } catch {
            /* capture is best effort. */
          }
        }
      }
      tiltCard(card, event);
      return;
    }

    tiltCard(card, event);
  });

  card.addEventListener("pointerdown", (event) => {
    if (motionQuery.matches || event.pointerType !== "touch") return;

    activePointer = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    captured = false;
    tiltCard(card, event);
  });

  const endPointer = (event: PointerEvent): void => {
    if (activePointer !== event.pointerId) return;

    if (captured && card.hasPointerCapture(event.pointerId)) {
      card.releasePointerCapture(event.pointerId);
    }
    activePointer = null;
    captured = false;
    resetCard(card);
  };

  card.addEventListener("pointerup", endPointer);
  card.addEventListener("pointercancel", endPointer);

  card.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;
    card.classList.remove("is-tilting");
    card.style.removeProperty("transform");
  });
}

motionQuery.addEventListener("change", () => {
  if (motionQuery.matches) resetAll();
  syncIdle();
});
coarseQuery.addEventListener("change", syncIdle);
wideQuery.addEventListener("change", syncIdle);

syncIdle();
