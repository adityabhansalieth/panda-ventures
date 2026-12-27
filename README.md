# Panda Ventures landing page

A landing page where the logo is the thesis. The ribbon P is rebuilt in 3D and comes apart into three layers as you scroll: the arch is Intelligence, the blade is Execution, the lower sheet is Coordination.

![The hero](docs/hero.webp)

| | |
|---|---|
| ![The mark wearing a flag, one place at a time](docs/regions.webp) | ![Struck words falling away as slices](docs/discipline.webp) |
| ![The beam and what misses it](docs/research.webp) | ![The statement inside the mark](docs/close.webp) |

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. Nothing has to be installed to see the site.

```bash
git clone https://github.com/adityabhansalieth/panda-ventures.git
```

```bash
cd panda-ventures && npm start
```

Then open **http://localhost:8123/site/** for the website, or **http://localhost:8123/boards/** for the 27 section templates.

Opening `site/index.html` by double-clicking will not show the 3D: browsers only load the scripts from a server, which is what `npm start` provides.

**Using Claude Code?** Open this folder and say "run the site". `CLAUDE.md` tells it what to do.

## What is here

| Folder | What it holds |
|---|---|
| `site/` | The finished website. Copy this folder to any static host as it is. |
| `site/sections/` | One folder per section: its HTML, CSS and script. Edit these. |
| `site/js/` | The 3D mark (`mark.js`), its scene and poses (`stage.js`), page logic (`main.js`). `mark-data.js` is generated. |
| `boards/` | All 27 section templates, three per section, with previews. |
| `agency/` | The design brief, motion and accessibility rules, and attention research. |
| `tools/` | Build, rendering and checking scripts. |
| `logo-reference.png` | The approved logo the 3D mark was traced from. |

## Change it

`site/index.html` is generated. Edit the files in `site/sections/`, or the header in `tools/build.mjs`, then run:

```bash
npm run build
```

Colours, fonts and spacing are in `site/css/base.css`.

**Contact address:** set `CONTACT` at the top of `site/sections/close/script.js`. Until then the page marks the address as a placeholder.

**Still needed from the founders:** the contact address, and team and advisor names and biographies for the "For allocators" section in `site/sections/close/section.html`. Do not invent them.

## Rendering and checks

These need a one-time setup:

```bash
npm install && npx playwright install chromium
```

Rendering also needs Python 3 with two packages:

```bash
python3 -m pip install pillow numpy
```

Keep `npm start` running in another terminal for the commands below.

| Command | What it does |
|---|---|
| `npm run render` | Re-renders the still images of the 3D mark in `site/assets/`, shown where 3D is off |
| `npm run render:boards` | Renders the 27 templates to PNG in `out/` |
| `npm run check` | Replays the known problem cases: small phones, rotation, direct links, no JavaScript, no WebGL |
| `npm test` | Tests the payment rules in the agent section |

`tools/trace.py` regenerates the 3D mark's shape from the logo. `tools/logo.py` regenerates the flat SVG logos and also needs `fonttools` and `brotli`.

## Before launch

- Add the contact address.
- Have a lawyer review the disclaimer and the links for allocators.
- Get the fund's approval of the wording.
- Test in Safari and on real phones. So far it has only been tested in Chromium.

## Rights

The Panda Ventures name, logo and copy belong to their owner, and no licence to reuse them is given here. Bundled third-party work keeps its own licence: [three.js](https://github.com/mrdoob/three.js) (MIT), [GSAP](https://gsap.com/standard-license) (GreenSock standard licence), and [Red Hat Display and Text](https://github.com/RedHatOfficial/RedHatFont) (SIL Open Font License), and [flag-icons](https://github.com/lipis/flag-icons) (MIT). The wordmark was drawn from [Montserrat](https://github.com/JulietaUla/Montserrat) (SIL Open Font License).
