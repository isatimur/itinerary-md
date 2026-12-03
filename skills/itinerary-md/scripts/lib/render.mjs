// Render a trip to print-ready HTML: the booklet (one page per day) and the
// one-page summary. The phone page is in phone.mjs and the calendar in ics.mjs.

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, FORMAT_PAPERS } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildTrip } from './trip.mjs';
import { BASE_CSS, FIT_SCRIPT } from './css.mjs';
import { itemHtml, dayHead, packingHtml, documentsHtml, contactsHtml } from './markup.mjs';

export function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

export function pickPaper(id, format) {
  const paper = PAPERS[id];
  if (!paper || !FORMAT_PAPERS[format].includes(id)) throw new Error(`unknown paper "${id}" for the ${format}; use one of: ${FORMAT_PAPERS[format].join(', ')}`);
  return paper;
}

export function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

function shell({ trip, themes, paper, body, webfonts }) {
  return `<!doctype html>
<html lang="${esc(trip.lang)}" dir="${langDir(trip.lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(trip.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
<div class="sheets">
${body}
</div>
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

const pageStyle = (paper, base) => `style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${(paper.w / base).toFixed(4)}"`;
const foot = (trip, n) => `<footer class="pg-foot"><span dir="auto">${esc(trip.title)}</span><span>${n}</span></footer>`;

function coverPage(trip, theme, st) {
  const L = trip.L;
  const places = [];
  for (const d of trip.days) if (d.place && places[places.length - 1] !== d.place) places.push(d.place);
  return `<section class="page cover theme-${theme.id}" ${st}>
<div class="pg-body cover-body">
<p class="c-kicker">${esc(trip.range)}</p>
<h1 class="c-title" dir="auto">${esc(trip.title)}</h1>
${trip.subtitle ? `<p class="c-sub" dir="auto">${esc(trip.subtitle)}</p>` : ''}
${trip.travellers.length ? `<p class="c-trav" dir="auto">${trip.travellers.map(esc).join(' · ')}</p>` : ''}
${places.length ? `<ul class="c-route">${places.map((p) => `<li dir="auto">${esc(p)}</li>`).join('')}</ul>` : ''}
<div class="c-stats"><span><b>${trip.nights}</b> ${esc(trip.nights === 1 ? L.night : L.nights)}</span><span><b>${trip.days.length}</b> ${esc(L.days)}</span></div>
</div>
</section>`;
}

function glancePage(trip, theme, st, n) {
  const L = trip.L;
  const rows = trip.days
    .map((d) => `<li class="g-row"><span class="g-n">${d.number}</span><span class="g-d">${esc(d.medium)}</span><span class="g-t" dir="auto">${esc(d.title || d.long)}${d.place ? `<span class="g-p">${esc(d.place)}</span>` : ''}</span></li>`)
    .join('');
  const bookings = trip.days.flatMap((d) => d.items.filter((i) => i.ref).map((i) => ({ d, i })));
  const bk = bookings.length
    ? `<h2 class="sec">${esc(L.bookings)}</h2>${bookings.map(({ d, i }) => `<div class="bk"><b>${esc(d.medium)}</b><span dir="auto">${esc(i.title)}</span><b dir="auto">${esc(i.ref)}</b></div>`).join('')}`
    : '';
  return `<section class="page glance theme-${theme.id}" ${st}>
<header class="pg-head"><h2 class="sec">${esc(L.glance)}</h2></header>
<div class="pg-body"><ol>${rows}</ol>${bk}<p class="local">${esc(L.local)}</p></div>
${foot(trip, n)}
</section>`;
}

function dayPage(trip, day, theme, st, n) {
  return `<section class="page day theme-${theme.id}" data-max="1.2" ${st}>
<header class="pg-head">${dayHead(day, trip.L)}</header>
<div class="pg-body"><ol class="items">${day.items.map((i) => itemHtml(i, trip.L)).join('\n')}</ol></div>
${foot(trip, n)}
</section>`;
}

function listPage(trip, theme, st, n, title, inner, cls) {
  return `<section class="page ${cls} theme-${theme.id}" ${st}>
<header class="pg-head"><h2 class="sec">${esc(title)}</h2></header>
<div class="pg-body">${inner}</div>
${foot(trip, n)}
</section>`;
}

/** All pages of the booklet, in order, as HTML strings. */
function bookletPages(trip, theme, paper) {
  const st = pageStyle(paper, 148);
  const L = trip.L;
  const pages = [];
  const add = (fn) => pages.push(fn);
  add(() => coverPage(trip, theme, st));
  add((n) => glancePage(trip, theme, st, n));
  for (const day of trip.days) add((n) => dayPage(trip, day, theme, st, n));
  if (trip.packing.length) add((n) => listPage(trip, theme, st, n, L.packing, `<div class="cols">${packingHtml(trip)}</div>`, 'pack'));
  const docs = [];
  if (trip.contacts.length) docs.push(`<h2 class="sec">${esc(L.contacts)}</h2><div class="cols blk">${contactsHtml(trip)}</div>`);
  if (trip.documents.length) docs.push(`<h2 class="sec">${esc(L.documents)}</h2>${documentsHtml(trip)}`);
  if (trip.notes) docs.push(`<h2 class="sec">${esc(L.notes)}</h2><p class="note-text" dir="auto">${esc(trip.notes).replace(/\n/g, '<br>')}</p>`);
  if (docs.length) add((n) => `<section class="page docs theme-${theme.id}" ${st}>\n<div class="pg-body">${docs.join('')}</div>\n${foot(trip, n)}\n</section>`);
  // A folded booklet needs a multiple of four pages: fill the end with note pages.
  while (pages.length % 4) add((n) => listPage(trip, theme, st, n, L.notes, '<div class="ruled"></div>', 'blank'));
  return pages.map((fn, i) => fn(i + 1));
}

/** Render the printed booklet: cover, overview, one page per day, lists, note pages. */
export function renderBooklet(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || DEFAULT_PAPER.booklet, 'booklet');
  const trip = buildTrip(doc);
  return shell({ trip, themes: [t], paper: p, body: bookletPages(trip, t, p).join('\n'), webfonts });
}

/** Render the one-page summary: every day in a few columns. */
export function renderSummary(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || DEFAULT_PAPER.summary, 'summary');
  const trip = buildTrip(doc);
  const L = trip.L;
  const days = trip.days
    .map((d) => `<section class="sum-day"><h3 dir="auto">${esc(L.day)} ${d.number} · ${esc(d.medium)}<small dir="auto">${esc([d.title, d.place].filter(Boolean).join(' · '))}</small></h3>${d.items
      .map((i) => {
        const tm = i.times;
        const time = tm ? esc(tm.start) : '·';
        const end = tm && tm.endMs !== undefined ? ` <em>→ ${esc(tm.end)}${tm.shift ? `${tm.shift > 0 ? '+' : '−'}${Math.abs(tm.shift)}` : ''}</em>` : '';
        return `<div class="sum-row"><time>${time}</time><span dir="auto">${esc(i.title)}${end}</span></div>`;
      })
      .join('')}</section>`)
    .join('');
  const contacts = trip.contacts.slice(0, 6).map((c) => `<span dir="auto"><b>${esc(c.name)}</b>${c.phone ? ` ${esc(c.phone)}` : ''}</span>`).join('');
  const st = pageStyle(p, 210);
  const body = `<section class="page summary theme-${t.id}" data-max="1.5" ${st}>
<header class="pg-head"><p class="c-kicker">${esc(trip.range)}</p><h1 class="c-title" dir="auto">${esc(trip.title)}</h1>${trip.subtitle ? `<p class="c-sub" dir="auto">${esc(trip.subtitle)}</p>` : ''}${trip.travellers.length ? `<p class="c-trav" dir="auto">${esc(trip.travellers.join(' · '))}</p>` : ''}</header>
<div class="pg-body"><div class="sum-days">${days}</div>${contacts ? `<div class="sum-foot"><b>${esc(L.sos)}</b>${contacts}</div>` : ''}</div>
<footer class="pg-foot"><span>${esc(L.local)}</span><span>${esc(L.summary)}</span></footer>
</section>`;
  return shell({ trip, themes: [t], paper: p, body, webfonts });
}

/** The cover and first day of each chosen theme, side by side, for the user to pick one. */
export function renderPreview(doc, { themes = ['luggage', 'minimal', 'luxe'], paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || DEFAULT_PAPER.booklet, 'booklet');
  const trip = buildTrip(doc);
  const st = pageStyle(p, 148);
  const body = list
    .map((t) => `<figure class="preview"><div class="preview-pair">${coverPage(trip, t, st)}${dayPage(trip, trip.days[0], t, st, 3)}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return shell({ trip, themes: list, paper: p, body, webfonts });
}
