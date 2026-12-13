// The live island: brings a server-rendered colony to life in the browser, and does nothing when it shouldn't.
// The page is complete without it: the server renders the still (STILL.hero, STILL.mark) into the element.
//
//   import { hero } from './colony.ts';
//   import { live } from './live.ts';
//   live(document.querySelector('.hero-day')!, (t) => hero('day', { t }));
//
// It never starts under prefers-reduced-motion, pauses while the element is off screen or the tab is hidden,
// draws at most `fps` frames a second, and returns a function that stops it for good. Where the device can't keep up
// (three frames in a row over `slowMs`, as on a renderer without a GPU), it settles on the frame it has and stops.

export function live(el: Element, draw: (t: number) => string, o: { fps?: number; slowMs?: number } = {}) {
  const fps = o.fps ?? 25, slowMs = o.slowMs ?? 120;
  let slow = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, onScreen = false, clock = 0, last = 0, drawn = -1, stopped = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (last) { slow = now - last > slowMs ? slow + 1 : 0; if (slow >= 3) { stopped = true; sync(); return; } clock += Math.min(0.1, (now - last) / 1000); } // time only passes while it runs, so it resumes where it paused
    last = now;
    if (clock - drawn < 1 / fps) return;
    drawn = clock;
    el.innerHTML = draw(clock);
  };
  const sync = () => {
    const run = !stopped && onScreen && !document.hidden && !reduce.matches;
    if (run && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
  io.observe(el);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  return () => { stopped = true; sync(); io.disconnect(); document.removeEventListener('visibilitychange', sync); reduce.removeEventListener('change', sync); };
}
