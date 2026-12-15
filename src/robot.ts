/**
 * ASCII robot: draws an image (public/robot.svg) onto an offscreen canvas,
 * samples it on a character grid, and renders each sample as a glyph
 * particle. Particles fly into place on load and are pushed away by the
 * pointer, then spring back home.
 *
 * The animation loop only runs while something is moving and the canvas is
 * on screen; once every glyph is home it draws one final frame and stops.
 */

/** Glyphs from sparse to dense. A pixel's brightness picks its glyph:
 *  dark fills become dots, white outlines become `@`. */
const GLYPHS = " .:-=+*#%@";

interface Particle {
  hx: number; // home position
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: string;
  alpha: number; // resting opacity
  bright: boolean; // drawn in the light colour instead of neon
  delay: number; // seconds before it starts flying in
  phase: number; // shimmer offset
}

interface Options {
  /** Colour for dense glyphs (outlines, eyes). */
  light: string;
  /** Colour for sparse glyphs (fills). */
  neon: string;
}

// Read live (`.matches`), so changing the OS setting applies without a reload.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/** Loads the source drawing. Same-origin, so the canvas can read its pixels. */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

/** Glyph size in CSS px for a canvas of `size` px: smaller canvas, finer glyphs. */
function fontSizeFor(size: number): number {
  if (size >= 360) return 7;
  if (size >= 260) return 6;
  return 5;
}

/**
 * Draws the image on a hidden canvas and reads it back on a grid of glyph
 * cells. Every cell over an opaque pixel becomes one particle.
 * With `intro`, particles start scattered around their home and fade in.
 */
function sample(img: HTMLImageElement, size: number, intro: boolean): Particle[] {
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  // Leave a small margin so scattered glyphs at the edge are not clipped.
  const scale = 0.92;
  const draw = size * scale;
  const pad = (size - draw) / 2;
  ctx.drawImage(img, pad, pad, draw, draw);
  const { data } = ctx.getImageData(0, 0, size, size);

  const fs = fontSizeFor(size);
  // Monospace glyphs are roughly 0.6 wide and 1.1 tall relative to font size.
  const colGap = fs * 0.68;
  const rowGap = fs * 1.12;
  const particles: Particle[] = [];

  for (let y = rowGap / 2; y < size; y += rowGap) {
    for (let x = colGap / 2; x < size; x += colGap) {
      const i = (Math.floor(y) * size + Math.floor(x)) * 4;
      if (data[i + 3] < 128) continue; // transparent: no glyph here
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / (3 * 255);
      const glyph = GLYPHS[Math.max(1, Math.round(brightness * (GLYPHS.length - 1)))];
      particles.push({
        hx: x,
        hy: y,
        x: intro ? x + (Math.random() - 0.5) * size * 1.1 : x,
        y: intro ? y + (Math.random() - 0.5) * size * 1.1 : y,
        vx: 0,
        vy: 0,
        glyph,
        alpha: 0.35 + brightness * 0.65,
        bright: brightness > 0.7,
        delay: intro ? Math.random() * 0.5 : 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  // Draw all neon glyphs first, then all light ones: one colour switch per frame.
  particles.sort((a, b) => Number(a.bright) - Number(b.bright));
  return particles;
}

/**
 * Turns `canvas` into the animated ASCII robot. Resolves once the image has
 * loaded and the first frame is scheduled; rejects if the image fails to load
 * (the caller then hides the canvas).
 */
export async function mountRobot(
  canvas: HTMLCanvasElement,
  src: string,
  { light, neon }: Options,
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = await loadImage(src);

  let size = 0; // canvas size in CSS px (it is always square)
  let particles: Particle[] = [];
  let start = 0; // timestamp the current animation started from
  let introDone = false; // true once the fly-in is over (or skipped)
  let frame = 0; // pending requestAnimationFrame id, 0 when the loop is stopped
  let visible = true; // whether the canvas is on screen

  // Pointer position in canvas px. (tx, ty) is the latest real position;
  // (x, y) eases towards it so the scatter follows the cursor smoothly.
  // -1e4 means "far away": no glyph is affected.
  const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, active: false };

  /** (Re)samples the image for the canvas's current CSS size. No-op if unchanged. */
  const build = (intro: boolean) => {
    const next = Math.round(canvas.clientWidth);
    if (!next || next === size) return;
    size = next;
    // Back the canvas with device pixels (capped at 2x) so glyphs stay sharp.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = sample(img, size, intro && !reducedMotion.matches);
    start = performance.now();
    introDone = reducedMotion.matches || !intro;
    wake();
  };

  /** Draws every particle at its current position. */
  const render = (elapsed: number) => {
    ctx.clearRect(0, 0, size, size);
    const fs = fontSizeFor(size);
    ctx.font = `${fs}px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let colour = "";
    for (const p of particles) {
      const t = elapsed - p.delay;
      if (t < 0) continue;
      const fade = introDone ? 1 : Math.min(t / 1.1, 1);
      // While hovered, glyphs flicker slightly, each on its own phase.
      const shimmer = pointer.active ? Math.sin(elapsed * 3 + p.phase) * 0.12 : 0;
      const want = p.bright ? light : neon;
      if (want !== colour) {
        ctx.fillStyle = want;
        colour = want;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * fade + shimmer));
      ctx.fillText(p.glyph, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  };

  /** Advances the simulation one step. Returns true while anything moves. */
  const step = (elapsed: number, dt: number): boolean => {
    // Ease the effective pointer towards the real one.
    pointer.x += (pointer.tx - pointer.x) * 0.25;
    pointer.y += (pointer.ty - pointer.y) * 0.25;

    // Scatter strength: how far the pointer reaches and how hard it pushes.
    // Reduced motion gets a smaller, softer version instead of none.
    const gentle = reducedMotion.matches;
    const radius = size * (gentle ? 0.12 : 0.2);
    const push = gentle ? 1.2 : 3.2;
    let moving = false;

    for (const p of particles) {
      const t = elapsed - p.delay;
      if (t < 0) {
        moving = true;
        continue;
      }
      // Pull towards home: soft at first so the fly-in looks loose.
      const settle = introDone ? 1 : Math.min(t / 1.6, 1);
      const pull = 0.015 + 0.075 * (1 - Math.pow(1 - settle, 3));
      p.vx += (p.hx - p.x) * pull * dt;
      p.vy += (p.hy - p.y) * pull * dt;

      // Push away from the pointer, strongest at the centre, zero at `radius`.
      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < radius) {
          const f = (1 - d / radius) ** 2 * push * dt;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }

      // Friction, so particles settle instead of oscillating forever.
      const damping = Math.pow(0.84, dt);
      p.vx *= damping;
      p.vy *= damping;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Still moving if it is off home or has speed (both in px).
      const off = Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y);
      if (off > 0.05 || Math.abs(p.vx) + Math.abs(p.vy) > 0.05) moving = true;
    }

    if (!introDone && elapsed > 2.2) introDone = true;
    return moving || pointer.active || !introDone;
  };

  let last = 0; // timestamp of the previous frame, 0 when the loop was stopped

  /** One animation frame. Keeps scheduling itself only while needed. */
  const tick = (now: number) => {
    const elapsed = (now - start) / 1000;
    // dt is measured in 60 fps frames so the physics feels the same at 120 Hz.
    const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
    last = now;
    const moving = step(elapsed, dt);
    render(elapsed);
    if (moving && visible) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = 0;
      last = 0;
      if (!moving) {
        // Everything has settled: snap exactly home and draw a clean final frame.
        for (const p of particles) {
          p.x = p.hx;
          p.y = p.hy;
          p.vx = p.vy = 0;
        }
        render(elapsed);
      }
    }
  };

  /** Starts the loop if it is stopped (and the canvas is visible). */
  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }

  // ---- pointer input -------------------------------------------------
  /** Converts a pointer event to canvas px (the canvas may be CSS-scaled). */
  const toLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * size;
    pointer.ty = ((e.clientY - r.top) / r.height) * size;
  };
  const onMove = (e: PointerEvent) => {
    toLocal(e);
    // On entry, jump straight to the pointer instead of easing in from far away.
    if (!pointer.active) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.active = true;
    wake();
  };
  const onLeave = () => {
    pointer.active = false;
    pointer.tx = pointer.ty = -1e4;
    wake();
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointercancel", onLeave);
  // A finger lifting off means the "hover" is over; a mouse button release does not.
  canvas.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") onLeave();
  });

  // Pause while scrolled off screen; resume when it comes back.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(canvas);

  // Re-sample when the canvas changes size (responsive CSS), debounced.
  // No intro on resize: the robot just redraws at the new size.
  let resizeTimer = 0;
  new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => build(false), 120);
  }).observe(canvas);

  build(true);
}
