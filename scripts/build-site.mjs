// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-booklet|summary|phone.html and <example>.ics   every example
//   site/shots/*.jpg                                                          real screenshots of that output
//   site/sitemap.xml                                                          the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderBooklet, renderSummary } from '../skills/itinerary-md/scripts/lib/render.mjs';
import { renderPhone } from '../skills/itinerary-md/scripts/lib/phone.mjs';
import { renderIcs } from '../skills/itinerary-md/scripts/lib/ics.mjs';
import { validate } from '../skills/itinerary-md/scripts/lib/validate.mjs';

const SITE_URL = 'https://isatimur.github.io/itinerary-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// The example that shows each theme, and a moment inside its trip for the phone shot (UTC).
export const SHOWCASE = {
  luggage: { example: 'douro-weekend', now: '2026-05-16T09:30:00Z' },
  minimal: { example: 'tokyo-spring', now: '2026-03-28T02:30:00Z' },
  field: { example: 'elqui-stargazing', now: '2026-04-06T02:00:00Z' },
  luxe: { example: 'vienna-zurich', now: '2026-03-28T19:00:00Z' },
  roadtrip: { example: 'west-to-big-sky', now: '2026-07-12T17:30:00Z' },
};

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const docs = {};
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  const out = (suffix, text) => writeFileSync(path.join(exDir, name + suffix), text);
  out('-booklet.html', renderBooklet(doc));
  out('-summary.html', renderSummary(doc));
  out('-phone.html', renderPhone(doc));
  out('.ics', renderIcs(doc));
  for (const s of ['-booklet.html', '-summary.html', '-phone.html']) pages.push(name + s);
}
console.log(`rendered ${pages.length} pages and ${examples.length} calendars into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${p}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const jpg = { type: 'jpeg', quality: 86 };

  // Booklet pages: the cover and the first day, per theme.
  const sheet = await browser.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 1.6 });
  for (const [theme, { example }] of Object.entries(SHOWCASE)) {
    const file = path.join(exDir, `${example}-booklet.html`);
    const html = renderBooklet(docs[example], { theme });
    const tmp = path.join(exDir, `.${theme}.html`);
    writeFileSync(tmp, html);
    await openCard(sheet, tmp);
    if ((await sheet.evaluate(() => document.documentElement.dataset.fit)) !== 'ok') throw new Error(`${theme}: the text does not fit the page`);
    const els = await sheet.$$('.page');
    await els[0].screenshot({ path: path.join(shotDir, `cover-${theme}.jpg`), ...jpg });
    await els[2].screenshot({ path: path.join(shotDir, `day-${theme}.jpg`), ...jpg });
    console.log(`shot ${theme} cover and day (${path.basename(file)} in ${theme})`);
    rmSync(tmp);
  }
  // Booklet pages that are not days: the overview and the packing list, in the first theme.
  {
    const tmp = path.join(exDir, '.extra.html');
    writeFileSync(tmp, renderBooklet(docs['tokyo-spring'], { theme: 'minimal' }));
    await openCard(sheet, tmp);
    const els = await sheet.$$('.page');
    await els[1].screenshot({ path: path.join(shotDir, 'glance-minimal.jpg'), ...jpg });
    rmSync(tmp);
  }
  // One-page summary.
  {
    const tmp = path.join(exDir, '.summary.html');
    writeFileSync(tmp, renderSummary(docs['vienna-zurich'], { theme: 'luxe', paper: 'a4' }));
    await openCard(sheet, tmp);
    await (await sheet.$('.page')).screenshot({ path: path.join(shotDir, 'summary-luxe.jpg'), ...jpg });
    rmSync(tmp);
  }
  await sheet.close();

  // Phone page, in each theme, at a moment inside the trip so "now" and "next" show.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const phone = await ctx.newPage();
  for (const [theme, { example, now }] of Object.entries(SHOWCASE)) {
    const tmp = path.join(exDir, `.phone-${theme}.html`);
    writeFileSync(tmp, renderPhone(docs[example], { theme }));
    await phone.goto(`${pathToFileURL(tmp).href}?now=${now}`, { waitUntil: 'networkidle' });
    await phone.evaluate(() => document.fonts.ready);
    const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) throw new Error(`phone/${theme}: scrolls sideways by ${overflow}px`);
    await phone.evaluate(() => window.scrollTo(0, 0));
    await phone.screenshot({ path: path.join(shotDir, `phone-${theme}.jpg`), ...jpg });
    console.log(`shot phone-${theme}`);
    rmSync(tmp);
  }
  await browser.close();
}
