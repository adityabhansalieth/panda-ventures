const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, doc = document.documentElement;
let stage = null;
const { gsap, ScrollTrigger } = window; if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
// a direct link lands on its section, again if the page above it changed height, but never once the reader has taken over
let moved = false; for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { moved = true; }, { once: true, passive: true });
const land = () => { if (moved) return; const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to && performance.getEntriesByType('navigation')[0]?.type !== 'reload') to.scrollIntoView(); };
land();

const afterPaint = () => new Promise(resolve => {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => resolve(), { timeout: 700 });
    else setTimeout(resolve, 0);
  }));
});

const mods = ['hero', 'layers', 'belief', 'shifts', 'economy', 'regions', 'discipline', 'research', 'close'];
await Promise.all(mods.map(async id => { const el = document.getElementById(id); if (!el || !el.hasAttribute('data-js')) return;
  try { (await import(`../sections/${id}/script.js`)).default(el, { gsap, ScrollTrigger, reduced, stage }); } catch (e) { console.error(id, e); } }));

land();

await afterPaint();
if (window.__want3d) try {
  const { createStage } = await import('./stage.js');
  stage = createStage({ reduced });
  doc.classList.add('gl');
} catch (e) { /* the still images stay */ }
const drawIn = doc.classList.contains('wait'); // false once the still image has been shown: then the 3D mark just takes its place
doc.classList.remove('wait');
if (!stage) { doc.classList.remove('pinned'); doc.classList.add('no-gl'); }

// the canvas lives in whichever host is on screen
if (stage) {
  const hosts = { hero: ['rest', { snap: true, swayBy: 1 }], layers: ['apart', { swayBy: .5 }], regions: ['map', { swayBy: .7 }], close: ['rest', { swayBy: .35 }] };
  let at = '';
  const pick = () => { // whichever host shows most of itself owns the canvas
    let best = null, most = 1;
    for (const el of document.querySelectorAll('[data-host]')) {
      const id = el.closest('section').id, b = el.getBoundingClientRect(), v = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0);
      if ((id === 'regions' || id === 'layers') && !doc.classList.contains('pinned')) continue;
      if (v > most) { most = v; best = [id, el]; }
    }
    if (!best) { at = ''; return stage.stop(); }
    if (best[0] === at) return; at = best[0];
    stage.mount(best[1], ...hosts[at]);
    // each scene sets its own pose from the scroll position; after a jump it starts there instead of flying in
    dispatchEvent(new Event('scroll')); const sec = document.getElementById(at).getBoundingClientRect();
    if (at === 'hero' || sec.top < innerHeight * -.5) stage.snap();
    if (at === 'hero' && scrollY < innerHeight * .5 && !best[1].dataset.drawn) { best[1].dataset.drawn = 1; if (drawIn) stage.draw(); else stage.whole(); }
  };
  const io = new IntersectionObserver(pick, { threshold: [0, .15, .3, .5, .7, .9, 1] });
  window.__stage = stage; window.__io = io;
  document.querySelectorAll('[data-host]').forEach(h => io.observe(h));
  // stage-aware scenes started before the canvas existed; give them the stage now
  for (const id of ['hero', 'layers', 'regions', 'close']) {
    const el = document.getElementById(id); if (!el) continue;
    try { (await import(`../sections/${id}/script.js`)).default(el, { gsap, ScrollTrigger, reduced, stage, restage: true }); } catch (e) { console.error(id, e); }
  }
  dispatchEvent(new Event('scroll'));
}

// a direct link lands on its section even if something above changed height while loading
land();

// turning a phone: switch the scrolled scenes on or off, and keep the reader's place inside the one they are in
{ let spot = null, width = innerWidth; const all = [...document.querySelectorAll('main > section')];
  const note = () => { if (innerWidth !== width) return; spot = null; for (const s of all) { const b = s.getBoundingClientRect(), span = b.height - innerHeight; if (b.top <= 0 && b.bottom >= innerHeight && span > 0) spot = [s, -b.top / span]; } };
  addEventListener('scroll', note, { passive: true });
  addEventListener('resize', () => { const turned = innerWidth !== width, want = !!stage && !reduced && innerHeight >= 560, was = doc.classList.contains('pinned');
    if (turned || !matchMedia('(pointer:coarse)').matches) doc.classList.toggle('pinned', want); // a phone's address bar must not flip it
    if (spot && (turned || was !== doc.classList.contains('pinned'))) { const [s, k] = spot, y = s.getBoundingClientRect().top + scrollY; scrollTo(0, y + (s.offsetHeight - innerHeight) * k); }
    width = innerWidth; dispatchEvent(new Event('scroll')); }); }

// nav: solid over content, dark ink over the paper section
const nav = document.querySelector('.nav'), btn = nav.querySelector('.menu'), paper = document.querySelector('#discipline .sheet') || document.querySelector('.paper');
const tone = () => { nav.classList.toggle('scrolled', scrollY > 40); if (paper) { const b = paper.getBoundingClientRect(); nav.classList.toggle('on-paper', b.top < 40 && b.bottom > 40); } };
addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();
const open = v => { nav.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); btn.textContent = v ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => open(btn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
document.addEventListener('pointerdown', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) open(false); });
nav.addEventListener('focusout', e => { if (nav.classList.contains('open') && e.relatedTarget && !nav.contains(e.relatedTarget)) open(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); btn.focus(); } });
