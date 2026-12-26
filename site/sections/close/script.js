// The one place to add the contact address. Leave empty until the client confirms it.
const CONTACT = '';

const clamp = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
// The layers arrive apart, close into the mark, and the mark opens around the three lines.
function inside(root, stage) {
  const html = document.documentElement, box = root.querySelector('.re-form'), pin = root.querySelector('.pin'), lines = [...root.querySelectorAll('h2 span')], ways = root.querySelector('.ways');
  const show = (el, k) => { el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * 22}px)`; };
  const read = () => {
    if (!html.classList.contains('pinned')) { [...lines, ways].forEach(el => { el.style = ''; }); return; }
    const b = box.getBoundingClientRect(); if (b.top > innerHeight * 1.2 || b.bottom < 0) return;
    const p = clamp(-b.top / (b.height - innerHeight)); lines.forEach((l, i) => show(l, ease(clamp((p - .4 - i * .12) / .14)))); const w = ease(clamp((p - .78) / .14)); show(ways, w); ways.style.visibility = w < .02 ? 'hidden' : 'visible';
    if (stage.canvas.parentElement !== pin) return;
    const tall = innerWidth <= 760 || innerWidth < innerHeight, apart = stage.pose_('apart'), start = stage.frame({ ...apart, at: [0, 0], on: [0, -.04], size: tall ? .36 : .58 });
    const end = stage.frame(tall ? { at: [-.55, 1.6], on: [0, .28], size: Math.min(1.2, 1.98 * innerWidth / innerHeight), ry: .02 } : { at: [-.75, 1.45], on: [0, .2], size: 1.24, ry: .03 });
    stage.go(stage.mix(start, end, ease(clamp((p + .04) / .56))));
  };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
}

export default function init(root, { stage, reduced, restage } = {}) {
  if (stage && !reduced) inside(root, stage);
  if (restage) return;
  const $ = s => root.querySelector(s), tabs = [...root.querySelectorAll('[role=tab]')], said = $('.said'), plain = $('.plain'), slot = $('[data-contact]');
  const panel = t => document.getElementById(t.getAttribute('aria-controls'));
  let tab = tabs[0], mail = null;
  root.classList.add('on');

  // the letter as plain text; blanks stay visible as blanks
  const text = () => {
    const lines = [...panel(tab).querySelectorAll('.line')].map(l => `${l.querySelector('span').textContent} ${l.querySelector('textarea').value.trim().replace(/\s+/g, ' ').replace(/\.$/, '') || '________'}`);
    if (tab === tabs[0]) lines.splice(0, 2, `${lines[0]} ${lines[1]}`);
    return `Dear Panda Ventures,\n\n${lines.map(l => l + '.').join('\n')}\n`;
  };
  const grow = t => { t.style.height = '44px'; if (t.scrollHeight > 46) t.style.height = t.scrollHeight + 2 + 'px'; };
  const refresh = () => { said.textContent = ''; plain.hidden = true;
    if (mail) mail.href = `mailto:${CONTACT}?subject=${encodeURIComponent(tab === tabs[0] ? 'From a founder' : 'From an allocator or co-investor')}&body=${encodeURIComponent(text())}`; };

  if (CONTACT) {
    $('.to').hidden = false; $('[data-pending]').remove();
    slot.textContent = CONTACT; slot.classList.add('set'); mail = document.createElement('a'); mail.textContent = 'Open in your email app'; slot.append(' ', mail);
  }

  const select = (t, focus) => { tab = t;
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; panel(x).hidden = !on; });
    panel(t).querySelectorAll('textarea').forEach(grow); refresh(); if (focus) t.focus(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length], true); }); });
  // links to a letter, here and in the hero, open the matching letter, then the link jumps as usual
  document.querySelectorAll('a[href="#letter-founder"],a[href="#letter-allocator"]').forEach(a => a.addEventListener('click', () => select(tabs[+a.hash.endsWith('allocator')])));
  select(tabs.find(t => '#' + panel(t).id === location.hash) || tabs[0]);
  if (location.hash === '#letter-founder' || location.hash === '#letter-allocator') panel(tab).scrollIntoView();

  root.querySelectorAll('form').forEach(f => { f.addEventListener('submit', e => e.preventDefault());
    f.addEventListener('input', e => { grow(e.target); refresh(); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const all = [...f.querySelectorAll('textarea')]; (all[all.indexOf(e.target) + 1] || $('.copy')).focus(); } }); });
  addEventListener('resize', () => panel(tab).querySelectorAll('textarea').forEach(grow));

  $('.copy').addEventListener('click', async () => {
    const t = text(); plain.hidden = true;
    try { await navigator.clipboard.writeText(t); said.textContent = CONTACT ? 'Copied. Nothing has been sent: paste it into an email to us.' : 'Copied. Nothing has been sent. Keep it until our address is confirmed.'; }
    catch { plain.value = t; plain.hidden = false; plain.focus(); plain.select(); said.textContent = 'Your browser blocked copying. The letter is selected below, ready to copy.'; }
  });
}
