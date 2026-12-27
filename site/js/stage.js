// One WebGL canvas, moved between the three places the mark appears: hero, layers, close.
// Each host has a .mark-slot; CSS decides where the mark sits, this file only fits it there.
import * as THREE from '../vendor/three.module.min.js';
import { createMark, point, CAM_D } from './mark.js';

THREE.ColorManagement.enabled = false;
const REST = { rx: 0, ry: 0, ex: 0, z: 1, cx: 0, cy: 0, gi: 1, ge: 1, gc: 1, think: 0, act: 0, settle: 0, flag: 0 };
export const POSES = {
  rest: REST,
  apart: { ...REST, rx: .3, ry: -.46, ex: 1.55, z: .74 },
  intelligence: { ...REST, rx: .16, ry: -.34, ex: 1.55, z: .98, cx: 1.5, cy: 3.4, ge: .16, gc: .12, think: 1 },
  execution: { ...REST, rx: .12, ry: -.3, ex: 1.55, z: 1.02, cx: 0, cy: 0, gi: .1, gc: .12, act: 1 },
  map: { ...REST, rx: .1, ry: -.24, flag: 1 },
  coordination: { ...REST, rx: .08, ry: .42, ex: 1.55, z: 1.38, cx: -1.1, cy: -4.1, gi: .1, ge: .2, settle: 1 },
};
const mix = (a, b, k) => { const o = {}; for (const i in a) o[i] = a[i] + (b[i] - a[i]) * k; return o; };

// hairlines that live on a surface: options weighed on the canopy, exchanges across the sheet
function strands(name, n, along, uniforms, frag) {
  const pos = [], prm = [], v = new THREE.Vector3(), N = 90;
  for (let i = 0; i < n; i++) { const k = (i + .5) / n;
    for (let j = 0; j < N; j++) for (const q of [j / N, (j + 1) / N]) {
      const [t, u] = along === 't' ? [.1 + q * .82, .06 + k * .88] : [.03 + k * .8, q];
      point(name, t, u, v); pos.push(v.x, v.y, v.z); prm.push(i, q);
    } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('prm', new THREE.Float32BufferAttribute(prm, 2));
  return new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: 'attribute vec2 prm; varying vec2 p; void main(){ p=prm; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision highp float; varying vec2 p; uniform float uOn,uT; void main(){ float a=0.; ${frag} gl_FragColor=vec4(vec3(1.,.96,.88)*a*uOn,1.); }` }));
}

export function createStage({ reduced = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.className = 'stage'; canvas.setAttribute('aria-hidden', 'true');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0x080808, 1); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(2 * Math.atan(5 / CAM_D) * 180 / Math.PI, 1, .1, 100); cam.position.z = CAM_D;
  const scene = new THREE.Scene(), mark = createMark(), { intelligence: I, execution: E, coordination: C } = mark.parts; scene.add(mark.root);
  // nine options are swept, then one stays lit: a decision
  const opts = strands('canopy', 9, 't', { uOn: { value: 0 }, uT: { value: 0 } }, `
    float c=mod(uT,7.); float scan=c*2.4; float me=smoothstep(1.1,0.,abs(p.x-scan)); float pick=step(5.5,p.x)*step(p.x,6.5);
    float done=smoothstep(3.9,4.4,c)*(1.-smoothstep(6.5,7.,c)); float run=smoothstep(0.,.05,smoothstep(3.9,5.2,c)*1.05-p.y);
    a=.10+me*.5*(1.-done); a=mix(a,mix(.05,.95*run+.05,pick),done); a*=smoothstep(0.,.08,p.y)*smoothstep(1.,.86,p.y);`);
  I.add(opts);
  // two edges, two parties: value crosses one way, proof crosses back
  const deals = strands('sheet', 13, 'u', { uOn: { value: 0 }, uT: { value: 0 } }, `
    float s=fract(sin(p.x*12.9898)*43758.5453); float c=fract(uT*.17+s); float odd=mod(p.x,2.); float q=odd>.5?1.-p.y:p.y;
    float h=c*1.35-.1; float d=h-q; a=.09+.95*exp(-pow(d/.03,2.))+.32*step(0.,d)*exp(-d*7.);`);
  C.add(deals);

  // flags: [on the canopy, on the sheet]. The new pair runs in along the ribbon over the old one.
  const cloth = [mark.parts.intelligence.meshes[0], mark.parts.coordination.meshes[0]], cache = new Map(); let reveal = 1.2, shown = '';
  const texture = code => { if (!cache.has(code)) cache.set(code, new Promise(ok => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 768; c.height = 576; c.getContext('2d').drawImage(im, 0, 0, 768, 576); if (code === 'sg') c.getContext('2d').drawImage(im, 66, 0, 768, 576); // clear of the edge
    const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; ok(t); }; im.onerror = () => ok(null); im.src = `assets/flags/${code}.svg`; })); return cache.get(code); };
  // either side may be '' (that surface stays bare)
  async function flag(a, b) { const id = a + '|' + b; if (id === shown) return; const first = !shown; shown = id; const t = await Promise.all([a && texture(a), b && texture(b)]); if (shown !== id) return;
    cloth.forEach((m, i) => { const u = m.material.uniforms; u.fA.value = u.fB.value || t[i]; u.uA.value = first ? 0 : u.uB.value; u.fB.value = t[i] || u.fA.value; u.uB.value = t[i] ? 1 : 0; }); reveal = 0; kick(); }

  let host = null, slot = null, W = 0, H = 0, fit = null, pose = { ...REST }, goal = { ...REST }, drawP = reduced ? 1 : 0, drawing = false, t0 = 0, last = 0, raf = 0, live = false, px = 0, py = 0, sx = 0, sy = 0, sway = 1, snapNext = false;
  const labels = new Map();

  function measure() {
    if (!host) return;
    W = host.clientWidth; H = canvas.parentElement === host ? canvas.clientHeight : host.clientHeight;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.75 : 1.5)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const c = canvas.getBoundingClientRect(), s = slot.getBoundingClientRect();
    // lens shift instead of moving the object, so the front view stays true to the logo anywhere on screen
    fit = { x: ((s.left + s.width / 2 - c.left) / W) * 2 - 1, y: 1 - ((s.top + s.height / 2 - c.top) / H) * 2, k: Math.min(s.height / H, s.width / H * .94) };
  }
  function apply(now) {
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || .016)); // mount() can set `last` a little ahead of the next frame
    if (snapNext) { snapNext = false; pose = { ...goal }; } last = now;
    const e = reduced ? 1 : 1 - Math.exp(-dt * 5.5); pose = mix(pose, goal, e); sx += (px - sx) * e * .6; sy += (py - sy) * e * .6;
    const T = reduced ? 5.5 : now / 1000, idle = reduced ? 0 : sway;
    const s = fit.k * pose.z, root = mark.root; root.scale.setScalar(s);
    root.rotation.set(pose.rx + sy * .1 * idle + Math.sin(T * .31) * .03 * idle, pose.ry + sx * .22 * idle + Math.sin(T * .23) * .1 * idle, 0);
    const o = new THREE.Vector3(pose.cx, pose.cy, 0).applyEuler(root.rotation).multiplyScalar(-s); root.position.copy(o);
    I.position.set(0, pose.ex, 0); C.position.set(0, -pose.ex * 1.1, 0);
    cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -fit.x; cam.projectionMatrix.elements[9] = -fit.y; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const turn = Math.min(1, (Math.abs(root.rotation.x) + Math.abs(root.rotation.y)) * 1.3); mark.set('uRim', turn);
    if (drawing) { drawP = Math.min(1, (now - t0) / 2400); const q = 1 - (1 - drawP) ** 2.2; mark.draw(q); if (drawP >= 1) drawing = false; }
    else if (drawP >= 1) mark.draw(1);
    mark.gain('intelligence', pose.gi); mark.gain('execution', pose.ge * (drawing ? 1 : 1)); mark.gain('coordination', pose.gc);
    if (drawing) mark.draw(1 - (1 - drawP) ** 2.2);
    reveal = Math.min(1.2, reveal + dt / .95); for (const m of cloth) { const u = m.material.uniforms; u.uFlag.value = u.fA.value && u.fB.value ? pose.flag : 0; u.uReveal.value = reveal; u.uSilk.value = T * .5; }
    const flow = drawing || reduced ? 0 : .28 + pose.act * .5;
    mark.set('uFlow', flow); mark.set('uTime', T * (.07 + 0) % 1); for (const m of E.meshes) m.material.uniforms.uTime.value = (T * (pose.act > .5 ? .42 : .07)) % 1;
    opts.material.uniforms.uOn.value = pose.think; opts.material.uniforms.uT.value = T; opts.visible = pose.think > .01;
    deals.material.uniforms.uOn.value = pose.settle; deals.material.uniforms.uT.value = T; deals.visible = pose.settle > .01;
    r.render(scene, cam);
    const v = new THREE.Vector3();
    for (const [el, a] of labels) { point(a.surface, a.t, a.u, v); mark.parts[a.part].localToWorld(v); v.project(cam); el.style.transform = `translate3d(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px,0)`; }
  }
  function loop(now) { raf = 0; if (!live || document.hidden) return; apply(now); if (!reduced) raf = requestAnimationFrame(loop); }
  const kick = () => { if (!raf && live) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', () => { last = performance.now(); kick(); });
  addEventListener('resize', () => { measure(); kick(); });
  if (!reduced && matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  return {
    canvas, pose: () => pose,
    mount(el, name = 'rest', { snap = false, swayBy = 1 } = {}) { if (host !== el) { host = el; slot = el.querySelector('.mark-slot') || el; el.prepend(canvas); } goal = { ...POSES[name] }; sway = swayBy; if (snap) pose = { ...goal }; live = true; measure(); last = performance.now(); kick(); },
    blend(a, b, k) { goal = mix(POSES[a], POSES[b], k); kick(); }, snap() { snapNext = true; }, flag, preload(codes) { codes.forEach(texture); },
    go(name, extra) { goal = { ...(typeof name === 'string' ? POSES[name] : name), ...extra }; kick(); }, mix: (a, b, k) => mix(a, b, k),
    pose_: name => { const { z, cx, cy, ...p } = POSES[name]; return p; }, slot: () => fit ? [fit.x, fit.y] : [0, 0], size: () => fit ? fit.k : 1,
    // pose that puts a point of the mark (its own units) at a place on screen (-1..1) at an absolute size (1 = as tall as the screen)
    frame({ at: [x, y], on: [sx, sy], size, ...rest }) { const f = fit || { x: 0, y: 0, k: 1 }; return { ...REST, ...rest, z: size / f.k, cx: x - (sx - f.x) * 5 * W / H / size, cy: y - (sy - f.y) * 5 / size }; },
    whole() { drawP = 1; mark.draw(1); kick(); },
    draw() { if (reduced) { drawP = 1; return; } drawing = true; drawP = 0; t0 = performance.now(); mark.draw(0); kick(); },
    label(el, a) { labels.set(el, a); }, stop() { live = false; }, measure, renderOnce() { apply(performance.now()); },
  };
}
