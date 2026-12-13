/**
 * Sticky pinned horizontal rail for "Selected work".
 *
 * Desktop: the outer `.work-scroller` is made taller than the sticky panel by
 * exactly the horizontal travel of the track, so one pixel of vertical scroll
 * buys one pixel of horizontal travel:
 *
 *   travel      = last card right edge + trailing padding - track.clientWidth
 *                 (in Chromium this is scrollWidth - clientWidth + padding-right)
 *   step        = travel / (cards - 1)
 *   rail height = pin height + (cards - 1) * step  =  pin height + travel
 *
 * The inner `.work-pin` is sticky and 100svh, so it holds while the outer
 * section scrolls past. Progress comes from the outer section's rect:
 *
 *   progress = clamp(-scroller.getBoundingClientRect().top / travel, 0, 1)
 *
 * and only the track's transform is written in the rAF:
 *
 *   translate3d(-progress * travel, 0, 0)
 *
 * Wheel, touch, and pointer events are never intercepted. At progress 1 the
 * last card stops with the same right gutter as the first card's left gutter.
 *
 * No driver under 768px, and none whenever prefers-reduced-motion is set.
 * The markup then keeps the native horizontally scrollable, scroll-snapped
 * strip. A matchMedia `change` listener swaps modes live.
 *
 * Preview videos load lazily on hover or keyboard focus and reset on
 * leave/blur. Reduced motion disables both preview and the driver.
 */

const scroller = document.querySelector<HTMLElement>("[data-work-scroller]");
const pin = document.querySelector<HTMLElement>("[data-work-pin]");
const track = document.querySelector<HTMLElement>("[data-work-track]");
const fill = document.querySelector<HTMLElement>("[data-work-progress]");
const count = document.querySelector<HTMLElement>("[data-work-count]");
const rail = track?.closest<HTMLElement>(".work-rail") ?? null;
const soundButton = document.querySelector<HTMLButtonElement>("[data-work-sound]");
const soundLabel = soundButton?.querySelector<HTMLElement>("[data-sound-label]") ?? null;
const beds = Array.from(document.querySelectorAll<HTMLElement>(".bed-plant"));
let soundOn = false;
let currentVideo: HTMLVideoElement | null = null;

if (scroller && pin && track && fill && count) {
  const cards = Array.from(track.querySelectorAll<HTMLButtonElement>(".work-card"));
  const items = Array.from(track.querySelectorAll<HTMLElement>(".work-item"));
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wideQuery = window.matchMedia("(min-width: 768px)");
  const total = cards.length;

  let active = false;
  let native = false;
  let travel = 0;
  let pinHeight = 0;
  let progress = 0;
  let shownIndex = -1;
  let cardFractions: number[] = [];
  let frame = 0;
  let lastProgress = -1;
  let bounceTimer = 0;

  const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

  function setCount(value: number): void {
    if (total === 0 || cardFractions.length !== total) return;
    // Nearest card to the current position, so the label never skips a cut
    // just because travel is shorter than the full track width. Ties resolve
    // to the later card, which keeps the end state at the last cut.
    let index = 0;
    let best = Number.POSITIVE_INFINITY;
    for (let i = 0; i < cardFractions.length; i += 1) {
      const distance = Math.abs(cardFractions[i] - value);
      if (distance <= best) {
        best = distance;
        index = i;
      }
    }
    if (index === shownIndex) return;
    shownIndex = index;
    count.textContent = String(index + 1).padStart(2, "0");
  }

  function measureFractions(max: number): void {
    const padding = Number.parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    cardFractions = items.map((item) =>
      max > 0 ? clamp01((item.offsetLeft - padding) / max) : 0,
    );
  }

  function paintPinned(): void {
    track.style.transform = `translate3d(${(-progress * travel).toFixed(2)}px, 0, 0)`;
    fill.style.transform = `scaleX(${progress.toFixed(4)})`;
    setCount(progress);

    // Suction: a card that reaches the left edge shrinks, tilts, and fades
    // as if it were pulled into the slot beside the heading.
    if (rail) {
      const railRect = rail.getBoundingClientRect();
      const railLeft = railRect.left;
      // Suck starts the moment a card crosses the left edge, and the card
      // shrinks toward its own centre over its full width.
      for (const item of items) {
        const rect = item.getBoundingClientRect();
        const width = item.offsetWidth || rect.width || 1;
        const suck = clamp01((railLeft - rect.left) / width);
        item.style.setProperty("--suck", suck.toFixed(3));
      }
      // One flower grows for every few cards that pass through the portal.
      let passed = 0;
      for (const item of items) {
        if (item.getBoundingClientRect().right < railLeft) passed += 1;
      }
      const thresholds = [1, 3, 5];
      beds.forEach((bed, index) => {
        bed.style.setProperty("--grow", passed >= (thresholds[index] ?? 99) ? "1" : "0");
      });
      scroller.classList.toggle("is-portal", progress > 0.01);
    }
  }

  function paintNative(): void {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const value = max > 0 ? clamp01(track.scrollLeft / max) : 0;
    if (cardFractions.length !== total) measureFractions(max);
    fill.style.transform = `scaleX(${value.toFixed(4)})`;
    setCount(value);
  }

  function updatePinned(): void {
    if (!active) return;
    // Read geometry once. Nothing here writes a layout property.
    const rect = scroller.getBoundingClientRect();
    const distance = Math.max(1, scroller.offsetHeight - pinHeight);
    progress = clamp01(-rect.top / distance);

    // A short impulse on each frame while the page scrolls. CSS springs it
    // back, so the strip bobs instead of tracking the wheel rigidly.
    const delta = progress - lastProgress;
    if (lastProgress >= 0 && Math.abs(delta) > 0.0001) {
      const impulse = Math.max(-1, Math.min(1, delta * 70));
      if (Math.abs(impulse) > 0.02) {
        items.forEach((item, i) => {
          item.style.setProperty("--bounce", (impulse * (1 + (i % 3) * 0.15)).toFixed(3));
        });
        window.clearTimeout(bounceTimer);
        bounceTimer = window.setTimeout(() => {
          items.forEach((item) => item.style.setProperty("--bounce", "0"));
        }, 110);
      }
    }
    lastProgress = progress;

    paintPinned();
  }

  function measurePinned(): void {
    if (!active) return;
    pinHeight = pin.getBoundingClientRect().height;

    // Exactly enough travel that the last card's right edge sits one right
    // gutter inside the track, matching the first card's left gutter.
    // In Chromium this equals scrollWidth - clientWidth + padding-right.
    const last = items[items.length - 1];
    const trailing = Number.parseFloat(window.getComputedStyle(track).paddingRight) || 0;
    travel = last
      ? Math.max(0, last.offsetLeft + last.offsetWidth + trailing - track.clientWidth)
      : Math.max(0, track.scrollWidth - track.clientWidth);
    measureFractions(travel);

    // N is derived, not guessed: one step per gap between cards.
    const steps = Math.max(1, total - 1);
    const step = travel / steps;
    scroller.style.height = `${Math.round(pinHeight + steps * step)}px`;

    updatePinned();
  }

  function queuePinned(): void {
    if (!active || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      updatePinned();
    });
  }

  function onResize(): void {
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    measurePinned();
  }

  function attachPinned(): void {
    if (active || motionQuery.matches || !wideQuery.matches) return;
    active = true;
    scroller.classList.add("is-pinned");
    measurePinned();
    window.addEventListener("scroll", queuePinned, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
  }

  function detachPinned(): void {
    if (!active) return;
    active = false;
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    window.removeEventListener("scroll", queuePinned);
    window.removeEventListener("resize", onResize);
    scroller.classList.remove("is-pinned");
    scroller.classList.remove("is-portal");
    beds.forEach((bed) => bed.style.removeProperty("--grow"));
    scroller.style.removeProperty("height");
    track.style.removeProperty("transform");
    items.forEach((item) => {
      item.style.removeProperty("--suck");
      item.style.removeProperty("--bounce");
    });
    window.clearTimeout(bounceTimer);
    lastProgress = -1;
    shownIndex = -1;
  }

  function queueNative(): void {
    if (!native || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      paintNative();
    });
  }

  function attachNative(): void {
    if (native) return;
    native = true;
    cardFractions = [];
    track.addEventListener("scroll", queueNative, { passive: true });
    window.addEventListener("resize", onNativeResize, { passive: true });
    paintNative();
  }

  function onNativeResize(): void {
    cardFractions = [];
    paintNative();
  }

  function detachNative(): void {
    if (!native) return;
    native = false;
    track.removeEventListener("scroll", queueNative);
    window.removeEventListener("resize", onNativeResize);
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function sync(): void {
    if (motionQuery.matches || !wideQuery.matches) {
      detachPinned();
      attachNative();
    } else {
      detachNative();
      attachPinned();
    }
  }

  /** Vertical scroll position that puts a card at the rail's left gutter. */
  function progressForCard(index: number): number {
    const item = items[index];
    if (!item || travel <= 0) return 0;
    const padding = Number.parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    return clamp01((item.offsetLeft - padding) / travel);
  }

  /**
   * Keyboard focus and arrow navigation. The page also moves to the matching
   * vertical offset, so the rail and the scroll position never disagree and
   * a focused card is never left off-screen. Only focus calls this; wheel and
   * touch scrolling are untouched.
   */
  function revealPinned(index: number): void {
    if (!active) return;
    const target = progressForCard(index);
    progress = target;
    paintPinned();

    const rect = scroller.getBoundingClientRect();
    const distance = Math.max(0, scroller.offsetHeight - pinHeight);
    const sectionTop = window.scrollY + rect.top;
    const targetY = sectionTop + target * distance;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    if (Math.abs(window.scrollY - targetY) > 1) {
      window.scrollTo({
        top: Math.max(0, Math.min(maxY, targetY)),
        // Instant, so the page lands with the rail instead of smooth-scrolling
        // through intermediate progress values that would drag the track back.
        behavior: "instant",
      });
    }
  }

  function cardFrom(target: EventTarget | null): HTMLButtonElement | null {
    return target instanceof Element
      ? target.closest<HTMLButtonElement>(".work-card")
      : null;
  }

  track.addEventListener("focusin", (event) => {
    if (!active) return;
    const card = cardFrom(event.target);
    if (!card) return;
    const index = cards.indexOf(card);
    if (index >= 0) revealPinned(index);
  });

  track.addEventListener("keydown", (event) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;

    const card = cardFrom(event.target);
    if (!card) return;
    const index = cards.indexOf(card);
    if (index < 0) return;

    let next = index;
    if (event.key === "ArrowRight") next = Math.min(total - 1, index + 1);
    else if (event.key === "ArrowLeft") next = Math.max(0, index - 1);
    else if (event.key === "Home") next = 0;
    else next = total - 1;

    event.preventDefault();
    if (next === index) return;

    if (active) cards[next].focus({ preventScroll: true });
    else cards[next].focus();
  });

  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  function setCardState(card: HTMLButtonElement, playing: boolean): void {
    card.dataset.playing = playing ? "true" : "false";
    card.setAttribute("aria-pressed", String(playing));
    const label = card.dataset.label || "video";
    card.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${label}`);
  }

  function pauseCard(card: HTMLButtonElement): void {
    const video = card.querySelector<HTMLVideoElement>("video");
    if (video) video.pause();
    setCardState(card, false);
    if (video && currentVideo === video) currentVideo = null;
  }

  function playCard(card: HTMLButtonElement): void {
    const video = card.querySelector<HTMLVideoElement>("video");
    const source = video?.getAttribute("data-src");
    if (!video || !source || motionQuery.matches) return;

    // One video at a time, so a tap never leaves two clips talking over each other.
    cards.forEach((other) => {
      if (other !== card && other.dataset.playing === "true") pauseCard(other);
    });

    if (!video.getAttribute("src")) video.setAttribute("src", source);
    video.muted = !soundOn;
    currentVideo = video;
    setCardState(card, true);
    const attempt = video.play();
    if (attempt) void attempt.catch(() => setCardState(card, false));
  }

  function stopVideos(): void {
    track.querySelectorAll<HTMLVideoElement>("video").forEach((video) => {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        /* metadata may not be loaded yet. */
      }
    });
    cards.forEach((card) => setCardState(card, false));
    currentVideo = null;
  }

  function bindCard(card: HTMLButtonElement): void {
    // Touch and keyboard: the button toggles. No navigation, so a tap can never
    // send the page to the contact anchor.
    card.addEventListener("click", () => {
      if (card.dataset.playing === "true") pauseCard(card);
      else playCard(card);
    });

    // Pointer devices keep the hover preview.
    if (hoverQuery.matches) {
      card.addEventListener("mouseenter", () => playCard(card));
      card.addEventListener("mouseleave", () => {
        if (!card.contains(document.activeElement)) pauseCard(card);
      });
    }
  }

  cards.forEach(bindCard);

  soundButton?.addEventListener("click", () => {
    soundOn = !soundOn;
    soundButton.setAttribute("aria-pressed", String(soundOn));
    soundButton.classList.toggle("is-on", soundOn);
    if (soundLabel) soundLabel.textContent = soundOn ? "Sound on" : "Sound off";
    if (currentVideo) {
      currentVideo.muted = !soundOn;
      if (soundOn) void currentVideo.play().catch(() => {});
    }
  });

  motionQuery.addEventListener("change", () => {
    sync();
    if (motionQuery.matches) stopVideos();
  });
  wideQuery.addEventListener("change", sync);

  sync();

  // Web fonts and late images can change the panel's height, never its
  // horizontal travel, but a re-measure keeps both exact.
  window.addEventListener("load", () => {
    if (active) measurePinned();
  });
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (active) measurePinned();
    });
  }
}
