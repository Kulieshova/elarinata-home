import gsap from 'gsap';
import Lenis from 'lenis';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/great-vibes/400.css';
import './style.css';
import { createLinen, STYLES, SIZE, MONO, QUARTER, PLACES } from './linen.js';
import { ETSY, COLLECTIONS, GALLERY, REVIEWS, THREADS, THREAD_PICKS, THREAD_GROUPS } from './catalog.js';
import { t, named, fromCatalog, applyLanguage } from './i18n.js';

// Before anything is measured or built, so the Polish and Ukrainian pages lay out with their own words.
applyLanguage();

// The shop's details. Fill these in and the page, the footer and the order form start using them.
// `formEndpoint` is a form service address that accepts a POST (Formspree, Web3Forms, your own);
// without one, requests open the customer's email app addressed to `email`.
const SHOP = {
  first: 'Elarinata',
  second: 'Home',
  email: '',
  phone: '',
  formEndpoint: '',
  links: [
    ['Etsy', ETSY.shop],
    ['Instagram', 'https://www.instagram.com/rannia_ptashka/'],
    ['Pinterest', 'https://www.pinterest.com/kuleshova_elena/'],
    ['YouTube', 'https://youtube.com/@elarinata_home'],
  ],
};
SHOP.name = `${SHOP.first} ${SHOP.second}`.trim();

const LINENS = [
  ['White', '#fbfaf6'],
  ['Ivory', '#f1eadc'],
  ['Oatmeal', '#d9ccb4'],
  ['Sky', '#d7e2ec'],
];
// English names double as keys; `named` gives each in the page's language.
const STYLE_NAMES = { script: 'Script', italic: 'Italic', roman: 'Roman' };
const FRAME_NAMES = { none: 'No frame', laurel: 'Laurel', ring: 'Ring' };
const PLACE_NAMES = { right: 'Bottom right', center: 'Bottom centre', left: 'Bottom left', diagonal: 'Diagonal' };

// What the napkin starts with, until the customer chooses otherwise.
const START = { style: 'script', frame: 'none', thread: 16, linen: 'White', place: 'right' };
// Every napkin is finished with a plain hem for now (the 3D napkin can also draw hemstitch, 0, and a satin border, 2).
const EDGE = 1;

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * k * (k * (k * 6 - 15) + 10);

for (const el of document.querySelectorAll('[data-shop]')) el.textContent = SHOP[el.dataset.shop];
document.title = document.title.replace('Elarinata Home', SHOP.name);
for (const el of document.querySelectorAll('[data-etsy]')) el.href = ETSY[el.dataset.etsy];
for (const el of document.querySelectorAll('[data-etsy-text]')) el.textContent = ETSY[el.dataset.etsyText];
document.getElementById('year').textContent = String(new Date().getFullYear());

// ---------- The design being made ----------

const design = { letters: 'EH', ...START };
const colourOf = (list, name) => (list.find(([n]) => n === name) ?? list[0])[1];
const threadOf = (number) => THREADS.find(([n]) => n === number) ?? THREADS[0];
/** A thread as customers order it: its number on the shop's chart, then its name. */
const threadName = (number) => `${number} · ${named(threadOf(number)[1])}`;

const designer = document.getElementById('designer');
/** Colour swatches as radios; `more` marks those kept behind "All colours". */
function dots(holder, name, list) {
  for (const { value, label, hex, more } of list) {
    const el = document.createElement('label');
    el.title = label;
    if (more) el.dataset.more = '';
    el.innerHTML = `<input type="radio" name="${name}" value="${value}" aria-label="${label}" /><span style="--dot:${hex}"></span>`;
    holder.append(el);
  }
}
// One row per colour family, named once the whole chart is open.
const threadDots = document.getElementById('threads');
for (const [family, numbers] of THREAD_GROUPS) {
  const row = document.createElement('div');
  row.className = 'options dots thread-family';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', named(family));
  dots(row, 'thread', numbers.map((n) => ({ value: n, label: threadName(n), hex: threadOf(n)[2], more: !THREAD_PICKS.includes(n) })));
  const name = document.createElement('p');
  name.className = 'family-name';
  name.textContent = named(family);
  threadDots.append(name, row);
}
dots(document.getElementById('linens'), 'linen', LINENS.map(([n, hex]) => ({ value: n, label: named(n), hex })));

const moreThreads = document.getElementById('more-threads');
function showAllThreads(all) {
  threadDots.classList.toggle('is-all', all);
  moreThreads.setAttribute('aria-expanded', String(all));
  moreThreads.textContent = all ? t('threadsFewer') : t('threadsAll', { count: THREADS.length });
}
showAllThreads(false);
moreThreads.addEventListener('click', () => showAllThreads(!threadDots.classList.contains('is-all')));
// With so many threads, pointing at one names it; leaving shows the chosen one again.
const threadOutput = document.getElementById('thread-name');
threadDots.addEventListener('pointerover', (event) => {
  const input = event.target.closest('label')?.querySelector('input');
  if (input) threadOutput.textContent = threadName(Number(input.value));
});
threadDots.addEventListener('pointerleave', () => (threadOutput.textContent = threadName(design.thread)));

function showDesign() {
  // Letters are stitched as capitals; rewriting the field keeps the caret where the customer was typing.
  const field = designer.elements.letters;
  if (field.value !== design.letters) {
    const at = field.selectionStart;
    field.value = design.letters;
    if (document.activeElement === field) field.setSelectionRange(at, at);
  }
  for (const key of ['style', 'frame', 'thread', 'linen', 'place']) designer.elements[key].value = String(design[key]);
  threadOutput.textContent = threadName(design.thread);
  document.getElementById('linen-name').textContent = named(design.linen);
  const sample = [...design.letters].slice(0, 2).join('') || 'EH';
  for (const el of document.querySelectorAll('.sample')) {
    el.textContent = sample.toUpperCase();
  }
  const rows = [
    [t('sumLetters'), design.letters],
    [t('sumStyle'), `${named(STYLE_NAMES[design.style])}, ${named(FRAME_NAMES[design.frame]).toLowerCase()}`],
    [t('sumThread'), threadName(design.thread)],
    [t('sumLinen'), named(design.linen)],
    [t('sumPlace'), named(PLACE_NAMES[design.place])],
  ];
  document.getElementById('summary').replaceChildren(
    ...rows.flatMap(([k, v]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = k;
      dd.textContent = v || '—';
      return [dt, dd];
    }),
  );
}
const summaryLine = () =>
  t('summary', {
    letters: design.letters,
    style: named(STYLE_NAMES[design.style]),
    frame: named(FRAME_NAMES[design.frame]).toLowerCase(),
    thread: threadName(design.thread),
    linen: named(design.linen),
    place: named(PLACE_NAMES[design.place]).toLowerCase(),
  });

// ---------- The linen ----------

const canvas = document.getElementById('linen');
const holder = document.getElementById('linen-holder');
const frame = document.getElementById('preview-frame');
let linen = null;
try {
  linen = createLinen(canvas);
} catch (error) {
  // No WebGL: the page falls back to plain reading, with every caption visible.
  root.classList.add('no-3d');
  console.warn(error);
}

/** Letters need their font (and its Cyrillic part, if used) before they can be drawn for stitching. */
async function applyDesign() {
  showDesign();
  if (!linen) return;
  const st = STYLES[design.style];
  const text = design.letters || 'A';
  try {
    await document.fonts.load(`${st.italic ? 'italic ' : ''}${st.weight} 100px ${st.font}`, text + text.toUpperCase());
  } catch {
    /* the fallback serif is stitched instead */
  }
  linen.setDesign({
    letters: design.letters,
    style: design.style,
    frame: design.frame,
    thread: threadOf(design.thread)[2],
    linen: colourOf(LINENS, design.linen),
    edge: EDGE,
    place: placeShown(),
  });
}

designer.addEventListener('input', (event) => {
  const { name, value } = event.target;
  if (!name) return;
  design[name] = name === 'thread' ? Number(value) : name === 'letters' ? [...value.replace(/\s+/g, '')].slice(0, 3).join('').toUpperCase() : value;
  applyDesign();
  if (name === 'letters' || name === 'style' || name === 'frame') setView(view.name === 'open' ? 'open' : view.name);
});
designer.addEventListener('submit', (event) => event.preventDefault());

// ---------- Designs, gallery and reviews (from the Etsy shop) ----------

const make = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};
const out = (href, props, ...children) => make('a', { href, target: '_blank', rel: 'noopener', ...props }, ...children);
const arrow = () => make('span', { ariaHidden: 'true', textContent: ' ↗' });

const tabs = document.getElementById('design-tabs');
const grid = document.getElementById('design-grid');
const panel = document.getElementById('design-panel');
function showCollection(key, focus = false) {
  const chosen = COLLECTIONS.find((c) => c.key === key) ?? COLLECTIONS[0];
  const [label, intro] = fromCatalog(chosen.key, [chosen.label, chosen.intro]);
  for (const tab of tabs.children) {
    const on = tab.dataset.key === chosen.key;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on && focus) tab.focus();
    if (on) panel.setAttribute('aria-labelledby', tab.id);
  }
  document.getElementById('design-intro').textContent = intro;
  const all = document.getElementById('design-all');
  all.href = chosen.section ? ETSY.section(chosen.section) : ETSY.shop;
  all.replaceChildren(t('allOnEtsy', { label: label.toLowerCase() }), arrow());
  grid.replaceChildren(
    ...chosen.items.map(([id, english], i) => {
      const name = fromCatalog(id, english);
      const img = make('img', { src: `/photos/${id}.webp`, alt: name, loading: 'lazy', width: 794, height: 794 });
      const link = out(ETSY.listing(id), {}, make('span', { className: 'mat' }, make('span', { className: 'photo' }, img)), make('span', { className: 'design-name' }, name), make('span', { className: 'design-go' }, t('viewOnEtsy'), arrow()));
      const li = make('li', {}, link);
      li.style.setProperty('--i', String(i));
      return li;
    }),
  );
}
COLLECTIONS.forEach((c, i) => {
  const tab = make('button', { type: 'button', id: `tab-${c.key}`, textContent: fromCatalog(c.key, [c.label])[0] });
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', 'design-panel');
  tab.dataset.key = c.key;
  tab.addEventListener('click', () => showCollection(c.key));
  tab.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    showCollection(COLLECTIONS[(i + step + COLLECTIONS.length) % COLLECTIONS.length].key, true);
  });
  tabs.append(tab);
});
showCollection(COLLECTIONS[0].key);

// Two rows of photographs that drift in opposite directions as the page scrolls.
const driftBox = document.getElementById('drift');
const driftRows = [0, 1].map((r) => {
  const row = make('ul', { className: 'drift-row' });
  for (const [file, id, w, h, alt] of GALLERY.filter((_, i) => i % 2 === r)) {
    const img = make('img', { src: `/photos/${file}.webp`, alt: fromCatalog(file, alt), loading: 'lazy', width: w, height: h });
    const li = make('li', {}, out(ETSY.listing(id), { className: 'mat' }, img));
    li.style.setProperty('--ratio', String(w / h));
    row.append(li);
  }
  driftBox.append(row);
  return row;
});

document.getElementById('quotes').append(
  ...REVIEWS.map(([text, name, about], i) =>
    make('li', { className: 'reveal' }, make('blockquote', {}, make('p', { textContent: t('quote', { text: fromCatalog(`review${i}`, text) }) }), make('footer', {}, make('span', { className: 'who', textContent: name }), make('span', { textContent: fromCatalog(about, about) })))),
  ),
);

// Reviews are translated on the Polish and Ukrainian pages, which say so.
if (t('quotesNote')) document.getElementById('quotes').after(make('p', { className: 'hint', textContent: t('quotesNote') }));

// ---------- Scroll ----------

const lenis = reduceMotion ? null : new Lenis({ lerp: 0.11 });
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else target.scrollIntoView();
    history.replaceState(null, '', link.getAttribute('href'));
  });
}

const journey = document.querySelector('.journey');
const heroCopy = document.querySelector('.hero-copy');
const hint = document.querySelector('.scroll-hint');
const captions = [...document.querySelectorAll('.captions li')];
const CAPTION_AT = [
  [0.13, 0.42],
  [0.47, 0.68],
  [0.78, 1.01],
];
const header = document.querySelector('.site');

// One pose per moment of the journey; the napkin moves between them as the page scrolls.
let keys = [];
function buildKeys() {
  if (!linen) return;
  const aspect = window.innerWidth / window.innerHeight;
  const tall = aspect < 0.9;
  const { fit } = linen;
  const quarter = [QUARTER.x, QUARTER.y, -0.0105];
  const half = SIZE / 2;
  const side = tall ? [0, 0.2] : [0.3, 0];
  keys = [
    { p: 0, open: 0, target: quarter, dist: fit(half, half, tall ? 0.56 : 0.3, tall ? 0.3 : 0.5, aspect), anchor: tall ? [0, -0.36] : [0.44, -0.02], rot: [-0.34, -0.52, 0.13] },
    { p: 0.14, open: 0, target: quarter, dist: fit(half, half, tall ? 0.6 : 0.3, 0.42, aspect), anchor: side, rot: [-0.1, -0.16, 0.02] },
    { p: 0.36, open: 0.5, target: [0, QUARTER.y, 0], dist: fit(SIZE, half, tall ? 0.86 : 0.5, 0.5, aspect), anchor: side, rot: [-0.06, 0.12, 0] },
    { p: 0.58, open: 1, target: [0, 0, 0], dist: fit(SIZE, SIZE, tall ? 0.9 : 0.5, tall ? 0.5 : 0.72, aspect), anchor: side, rot: [-0.08, -0.08, 0.01] },
    { p: 0.68, open: 1, target: [0.02, -0.02, 0], dist: fit(SIZE, SIZE, tall ? 0.94 : 0.52, tall ? 0.52 : 0.75, aspect), anchor: side, rot: [-0.12, 0.02, 0.015] },
    { p: 0.92, open: 1, target: [MONO.x, MONO.y, 0], dist: fit(MONO.size * (tall ? 1.1 : 0.8), MONO.size * 0.5, tall ? 0.9 : 0.5, 0.5, aspect), anchor: tall ? [0, 0.3] : [0.3, 0.14], rot: [-0.46, 0.3, 0.05] },
    { p: 1, open: 1, target: [MONO.x + 0.004, MONO.y, 0], dist: fit(MONO.size * (tall ? 1.02 : 0.74), MONO.size * 0.46, tall ? 0.9 : 0.5, 0.5, aspect), anchor: tall ? [0, 0.3] : [0.3, 0.14], rot: [-0.5, 0.36, 0.05] },
  ];
}
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i] ?? 0, k));
function poseAt(p) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].p) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const k = ease(clamp((p - a.p) / (b.p - a.p)));
  return { open: lerp(a.open, b.open, k), target: mix3(a.target, b.target, k), dist: lerp(a.dist, b.dist, k), anchor: mix3(a.anchor, b.anchor, k), rot: mix3(a.rot, b.rot, k) };
}

// ---------- The designer's preview ----------

const view = { name: 'folded' };
// A monogram in the corner shows on the napkin folded in four; one along the bottom edge needs it
// folded only in half. The diagonal one is turned so its letters stand upright.
const VIEWS = {
  folded: (place) =>
    place.quarter
      ? { open: 0, target: [QUARTER.x, QUARTER.y, -0.0105], dist: linen.fit(SIZE / 2, SIZE / 2, 0.66, 0.66) * (place.angle ? 1.3 : 1), rot: [-0.16, -0.26, 0.04 - place.angle] }
      : { open: 0.5, target: [0, QUARTER.y, -0.004], dist: linen.fit(SIZE, SIZE / 2, 0.8, 0.66), rot: [-0.16, -0.2, 0.03] },
  open: () => ({ open: 1, target: [0, 0, 0], dist: linen.fit(SIZE, SIZE, 0.84, 0.84), rot: [-0.1, -0.1, 0.02] }),
  close: (place) => ({ open: place.quarter ? 0 : 0.5, target: [place.x, place.y, 0], dist: linen.fit(MONO.size, MONO.size, 0.92, 0.92), rot: [-0.34, 0.22, 0.03 - place.angle] }),
};
let shown = null; // the preview's pose as drawn, easing toward the chosen view
function setView(name) {
  view.name = name;
  for (const button of document.querySelectorAll('.views button')) button.setAttribute('aria-pressed', String(button.dataset.view === name));
}
for (const button of document.querySelectorAll('.views button')) button.addEventListener('click', () => setView(button.dataset.view));

// Turn the napkin by dragging; it settles back when let go.
const drag = { on: false, x: 0, y: 0, rx: 0, ry: 0 };
frame.addEventListener('pointerdown', (event) => {
  drag.on = true;
  drag.x = event.clientX;
  drag.y = event.clientY;
  frame.setPointerCapture(event.pointerId);
});
frame.addEventListener('pointermove', (event) => {
  if (!drag.on) return;
  drag.ry = clamp(drag.ry + (event.clientX - drag.x) * 0.006, -1, 1);
  drag.rx = clamp(drag.rx + (event.clientY - drag.y) * 0.006, -0.8, 0.8);
  drag.x = event.clientX;
  drag.y = event.clientY;
});
for (const type of ['pointerup', 'pointercancel']) frame.addEventListener(type, () => (drag.on = false));

const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
window.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
});

// ---------- Frame loop ----------

let stage = '';
let dpr = Math.min(window.devicePixelRatio || 1, 2);
/** The chosen placement shows in the designer; the scroll story always ends on the corner monogram. */
const placeShown = () => PLACES[stage === 'design' ? design.place : 'right'];
function setStage(next) {
  if (next === stage) return;
  stage = next;
  linen?.setDesign({ place: placeShown() });
  if (next === 'design') frame.append(canvas);
  else holder.append(canvas);
  sizeCanvas();
}
function sizeCanvas() {
  if (!linen) return;
  const box = stage === 'design' ? frame : holder;
  linen.resize(Math.max(1, box.clientWidth), Math.max(1, box.clientHeight), dpr);
}
window.addEventListener('resize', () => {
  buildKeys();
  sizeCanvas();
});
new ResizeObserver(() => stage === 'design' && sizeCanvas()).observe(frame);

let last = performance.now();
let slowFrames = 0;
function tick(now) {
  requestAnimationFrame(tick);
  if (lenis) lenis.raf(now);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;

  const box = journey.getBoundingClientRect();
  const p = clamp(-box.top / (box.height - window.innerHeight));
  header.classList.toggle('is-scrolled', window.scrollY > 40);
  heroCopy.style.opacity = String(clamp(1 - p / 0.06));
  heroCopy.style.visibility = p > 0.07 ? 'hidden' : 'visible';
  hint.style.opacity = String(clamp(1 - p / 0.03));
  captions.forEach((li, i) => li.classList.toggle('is-on', p >= CAPTION_AT[i][0] && p < CAPTION_AT[i][1]));

  const db = driftBox.getBoundingClientRect();
  if (db.bottom > 0 && db.top < window.innerHeight) {
    const through = clamp((window.innerHeight - db.top) / (window.innerHeight + db.height));
    driftRows.forEach((row, r) => {
      const spare = Math.max(0, row.scrollWidth - driftBox.clientWidth);
      row.style.transform = `translate3d(${-spare * (r ? 1 - through : through)}px,0,0)`;
    });
  }

  if (!linen || document.hidden) return;
  const inJourney = box.bottom > 0;
  const fr = frame.getBoundingClientRect();
  const inDesign = !inJourney && fr.bottom > -200 && fr.top < window.innerHeight + 200;
  setStage(inJourney ? 'journey' : inDesign ? 'design' : stage === 'design' ? 'design' : 'journey');
  if (!inJourney && !inDesign) return;

  pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 3));
  pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 3));
  const drift = reduceMotion ? 0 : 1;

  if (inJourney) {
    const pose = poseAt(p);
    const idle = drift * (1 - 0.6 * ease(clamp(p / 0.9)));
    pose.rot = [
      pose.rot[0] + idle * (0.035 * Math.sin(time * 0.7) + pointer.sy * 0.07),
      pose.rot[1] + idle * (0.06 * Math.sin(time * 0.5 + 1) + pointer.sx * 0.12),
      pose.rot[2] + idle * 0.012 * Math.sin(time * 0.4),
    ];
    pose.anchor = [pose.anchor[0], pose.anchor[1] + idle * 0.012 * Math.sin(time * 0.9)];
    linen.setOpen(pose.open, time, dt);
    linen.setPose(pose);
  } else {
    const goal = VIEWS[view.name](placeShown());
    if (!shown) shown = { ...goal };
    const k = 1 - Math.exp(-dt * 3.2);
    shown.open += clamp(goal.open - shown.open, -dt * 0.7, dt * 0.7);
    shown.dist = lerp(shown.dist, goal.dist, k);
    shown.target = mix3(shown.target, goal.target, k);
    shown.rot = mix3(shown.rot, goal.rot, k);
    if (!drag.on) {
      drag.rx *= Math.exp(-dt * 1.6);
      drag.ry *= Math.exp(-dt * 1.6);
    }
    linen.setOpen(shown.open, time, dt);
    linen.setPose({
      target: shown.target,
      dist: shown.dist,
      anchor: [0, 0],
      rot: [shown.rot[0] + drag.rx + drift * 0.02 * Math.sin(time * 0.7), shown.rot[1] + drag.ry + drift * 0.035 * Math.sin(time * 0.5), shown.rot[2]],
    });
  }
  linen.render();
  // If frames run long, draw fewer pixels rather than stutter.
  if (dt > 0.03 && dpr > 1) {
    slowFrames++;
    if (slowFrames > 45) {
      dpr = Math.max(1, dpr - 0.25);
      slowFrames = 0;
      sizeCanvas();
    }
  } else slowFrames = Math.max(0, slowFrames - 1);
}

// ---------- Reveals ----------

const seen = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      seen.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -12% 0px' },
);
for (const el of document.querySelectorAll('.reveal')) seen.observe(el);

// ---------- Order form ----------

const form = document.getElementById('order-form');
const status = document.getElementById('order-status');
const sent = document.getElementById('order-sent');
function complain(field, message) {
  document.getElementById(`${field.id}-error`).textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
function validate() {
  const { name, email } = form.elements;
  const okName = complain(name, name.value.trim() ? '' : t('needName'));
  const okEmail = complain(email, !email.value.trim() ? t('needEmail') : email.validity.valid ? '' : t('badEmail'));
  if (!okName) name.focus();
  else if (!okEmail) email.focus();
  return okName && okEmail;
}
for (const field of [form.elements.name, form.elements.email]) field.addEventListener('input', () => complain(field, ''));

function showSent(title, text) {
  sent.querySelector('h3').textContent = title;
  sent.querySelector('p').textContent = text;
  sent.hidden = false;
  form.classList.add('is-sent');
  sent.focus();
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  status.textContent = '';
  if (!validate()) return;
  const data = new FormData(form);
  data.set('design', summaryLine());

  if (SHOP.formEndpoint) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = t('sending');
    try {
      const response = await fetch(SHOP.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      showSent(t('sentTitle'), t('sentText', { email: data.get('email') }));
    } catch {
      status.textContent = SHOP.email ? t('failedEmail', { email: SHOP.email }) : t('failed');
    } finally {
      button.disabled = false;
    }
    return;
  }
  if (SHOP.email) {
    const lines = [
      `${t('mailDesign')}: ${summaryLine()}`,
      `${t('mailOrder')}: ${named(data.get('piece'))}${data.get('count') ? `, ${t('mailPieces', { count: data.get('count') })}` : ''}`,
      data.get('date') ? `${t('mailDate')}: ${data.get('date')}` : '',
      `${t('mailName')}: ${data.get('name')}`,
      `${t('mailEmail')}: ${data.get('email')}`,
      data.get('notes') ? `${t('mailNotes')}: ${data.get('notes')}` : '',
    ].filter(Boolean);
    window.location.href = `mailto:${SHOP.email}?subject=${encodeURIComponent(t('mailSubject'))}&body=${encodeURIComponent(lines.join('\n'))}`;
    showSent(t('mailTitle'), t('mailText'));
    return;
  }
  status.textContent = t('unconnected');
});

const contact = document.getElementById('foot-contact');
const contactRows = [
  SHOP.email && [SHOP.email, `mailto:${SHOP.email}`],
  SHOP.phone && [SHOP.phone, `tel:${SHOP.phone.replace(/[^+\d]/g, '')}`],
  ...SHOP.links,
].filter(Boolean);
for (const [text, href] of contactRows) {
  contact.append(make('li', {}, href.startsWith('http') ? out(href, {}, text, arrow()) : make('a', { href, textContent: text })));
}

// ---------- Start ----------

buildKeys();
setStage('journey');
showDesign();
applyDesign().then(() => {
  // Fonts that arrive late change how the letters are drawn, so stitch them again once all are in.
  document.fonts.ready.then(() => linen?.rebake());
});

if (!reduceMotion) {
  gsap.from('h1 .line > *', { yPercent: 115, duration: 1.5, ease: 'expo.out', stagger: 0.11, delay: 0.15 });
  gsap.from('.hero-copy .eyebrow, .hero-copy .lede, .hero-copy .button, .scroll-hint span', { opacity: 0, y: 14, duration: 1.2, ease: 'power3.out', stagger: 0.09, delay: 0.7 });
  gsap.from('.site', { opacity: 0, duration: 1.2, delay: 0.3 });
  if (linen) gsap.from(canvas, { opacity: 0, scale: 1.06, duration: 2.2, ease: 'power3.out', delay: 0.1, clearProps: 'all' });
}
requestAnimationFrame(tick);
