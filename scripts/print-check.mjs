// Prove the print layout: render every example in every theme on every paper, for the
// booklet (A5, A4) and the one-page summary (A4, US Letter). Print each to PDF in Chromium
// and require: the PDF has exactly as many pages as the HTML has sheets, the booklet is a
// multiple of four, the summary is one page, and the text fits at a readable size.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderBooklet, renderSummary } from '../skills/itinerary-md/scripts/lib/render.mjs';
import { validate } from '../skills/itinerary-md/scripts/lib/validate.mjs';
import { FORMAT_PAPERS } from '../skills/itinerary-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/itinerary-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = { booklet: 0.75, summary: 0.7 };
const RENDER = { booklet: renderBooklet, summary: renderSummary };

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const format of ['booklet', 'summary']) {
    for (const theme of THEME_IDS) {
      for (const paper of FORMAT_PAPERS[format]) {
        const name = `${path.basename(file, '.json')}-${format}-${theme}-${paper}`;
        const html = path.join(outDir, `${name}.html`);
        writeFileSync(html, RENDER[format](doc, { theme, paper }));
        await openCard(page, html);
        await page.emulateMedia({ media: 'print' });
        const info = await page.evaluate(() => ({
          fit: document.documentElement.dataset.fit,
          sheets: document.querySelectorAll('.page').length,
          scale: Math.min(...[...document.querySelectorAll('.page')].map((p) => Number(p.dataset.scale || 0))),
        }));
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        const shapeOk = format === 'summary' ? info.sheets === 1 : info.sheets % 4 === 0;
        const ok = pages === info.sheets && shapeOk && info.fit === 'ok' && info.scale >= MIN_SCALE[format];
        total++;
        if (!ok) failures++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${info.sheets} pages, fit=${info.fit}, min scale=${info.scale}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print to the right page count at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
