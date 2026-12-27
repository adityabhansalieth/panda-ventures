// Assembles site/index.html from site/sections/*/section.html. CSS and JS stay as separate, readable files.
import fs from 'fs'; const root=decodeURIComponent(new URL('..',import.meta.url).pathname), S=root+'site/';
const order=['hero','belief','layers','shifts','economy','regions','discipline','research','close'];
const w=JSON.parse(fs.readFileSync(root+'agency/word-paths.json')); const have=order.filter(i=>fs.existsSync(`${S}sections/${i}/section.html`));
const missing=order.filter(i=>!have.includes(i)); if(missing.length)console.log('not built yet:',missing.join(', '));
const body=have.map(i=>{let h=fs.readFileSync(`${S}sections/${i}/section.html`,'utf8').trim(); if(fs.existsSync(`${S}sections/${i}/script.js`)&&!/data-js/.test(h.slice(0,300)))h=h.replace(/<section /,'<section data-js ');return h;}).join('\n\n');
const word=`<svg class="w" viewBox="0 0 532 151" aria-hidden="true"><path fill="currentColor" d="${w.p}"/><path fill="currentColor" opacity=".86" d="${w.v}"/></svg>`;
const title='Panda Ventures';
const desc='Panda Ventures intends to invest in the infrastructure of an autonomous economy, where software decides, acts and pays.';
const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#080808">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Panda Ventures mark on a black ground">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="assets/og.png">
<script>/* decided before first paint, so nothing below moves later: js = scripts run, pinned = the scrolling 3D scene fits */
(d=>{d.classList.add('js');try{window.__gl=!!document.createElement('canvas').getContext('webgl2')}catch(e){window.__gl=false}
const low=(navigator.deviceMemory&&navigator.deviceMemory<4)||(navigator.connection&&navigator.connection.saveData);
window.__want3d=!!window.__gl&&!low&&!matchMedia('(prefers-reduced-motion: reduce)').matches; // phones too; weak or data-saving devices keep the still images
if(window.__want3d){d.classList.add('wait');setTimeout(()=>d.classList.remove('wait'),3000);if(innerHeight>=560)d.classList.add('pinned')} // wait = hold the still image back so the 3D mark can draw itself in, for 3 s at most
})(document.documentElement)</script>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preload" href="assets/mark-front.webp" as="image" type="image/webp">
<link rel="preload" href="fonts/red-hat-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/red-hat-text.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/shell.css">
${have.map(i=>`<link rel="stylesheet" href="sections/${i}/style.css">`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="wrap">
<a class="brand" href="#hero" aria-label="Panda Ventures, top of page"><img class="m" src="assets/mark.svg" alt="" width="36" height="34">${word}</a>
<ul id="nav-links"><li><a href="#layers">Thesis</a></li><li><a href="#shifts">Why now</a></li><li><a href="#economy">Agent economy</a></li><li><a href="#regions">Regions</a></li><li><a href="#discipline">What we ask</a></li><li><a href="#research">Risks</a></li><li class="only"><a href="#contact">Get in touch</a></li></ul>
<a class="btn" href="#contact">Get in touch</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>
</div></header>
<main id="main">
${body}
</main>
<script src="vendor/gsap.min.js" defer></script>
<script src="vendor/ScrollTrigger.min.js" defer></script>
<script type="module" src="js/main.js"></script>
</body>
</html>
`; fs.writeFileSync(S+'index.html',html); console.log('built',have.length,'sections',(html.length/1024|0)+'KB');
