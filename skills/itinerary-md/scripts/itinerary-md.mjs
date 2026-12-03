#!/usr/bin/env node
// itinerary-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderBooklet, renderSummary, renderPreview } from './lib/render.mjs';
import { renderPhone } from './lib/phone.mjs';
import { renderIcs } from './lib/ics.mjs';
import { PAPERS, FORMAT_PAPERS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';
export const FORMATS = ['booklet', 'summary', 'phone', 'ics'];
const EXT = { booklet: '-booklet.html', summary: '-summary.html', phone: '-phone.html', ics: '.ics' };
const PREVIEW_THEMES = ['luggage', 'minimal', 'luxe'];

const HELP = `itinerary-md ${VERSION}: trip notes to a booklet, a one-page summary, a phone page and a calendar

Usage:
  itinerary-md validate <trip.json>
  itinerary-md render   <trip.json> [--format booklet|summary|phone|ics|all] [--theme <id>] [--paper <id>]
                        [--out <file> | --out-dir <folder>]
  itinerary-md preview  <trip.json> [--themes a,b,c] [--out previews.html]
  itinerary-md pdf      <booklet.html> [--out booklet.pdf]      (needs Playwright)
  itinerary-md themes
  itinerary-md help | --version

Formats: booklet (A5 pages, folds to a booklet; or --paper a4), summary (one page, a4 or letter),
         phone (one offline web page), ics (calendar file), all (the four, in --out-dir).
Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the trip JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

const stem = (file) => path.basename(file).replace(/\.json$/i, '');

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function build(format, doc, { theme, paper, webfonts }) {
  if (format === 'booklet') return renderBooklet(doc, { theme, paper, webfonts });
  if (format === 'summary') return renderSummary(doc, { theme, paper, webfonts });
  if (format === 'phone') return renderPhone(doc, { theme, webfonts });
  return renderIcs(doc);
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      if (!file) throw new UsageError('Missing the trip JSON file.');
      const format = option(args.format, [...FORMATS, 'all'], 'format') || 'booklet';
      const theme = option(args.theme, THEME_IDS, 'theme');
      const doc = checked(file);
      const chosenTheme = theme || doc.theme || DEFAULT_THEME;
      if (format === 'all') {
        if (args.out) throw new UsageError('--format all writes four files; use --out-dir <folder> instead of --out.');
        const dir = typeof args['out-dir'] === 'string' ? args['out-dir'] : path.dirname(file);
        for (const f of FORMATS) {
          const out = path.join(dir, stem(file) + EXT[f]);
          write(out, build(f, doc, { theme: chosenTheme, paper: undefined, webfonts }));
          process.stdout.write(`wrote ${out}\n`);
        }
        return;
      }
      const asked = option(args.paper, Object.keys(PAPERS), 'paper');
      if (asked && format !== 'phone' && format !== 'ics' && !FORMAT_PAPERS[format].includes(asked)) {
        throw new UsageError(`--paper for the ${format} needs one of: ${FORMAT_PAPERS[format].join(', ')}`);
      }
      // The paper in the file applies only to the formats it fits.
      const paper = asked || (format in FORMAT_PAPERS && FORMAT_PAPERS[format].includes(doc.paper) ? doc.paper : undefined);
      const out = typeof args.out === 'string'
        ? args.out
        : path.join(typeof args['out-dir'] === 'string' ? args['out-dir'] : path.dirname(file), stem(file) + EXT[format]);
      const usedPaper = format === 'phone' || format === 'ics' ? undefined : paper || DEFAULT_PAPER[format];
      write(out, build(format, doc, { theme: chosenTheme, paper: usedPaper, webfonts }));
      const detail = format === 'ics' ? 'calendar' : `theme ${chosenTheme}${usedPaper ? `, paper ${PAPERS[usedPaper].label}` : ''}`;
      process.stdout.write(`wrote ${out}: ${format}, ${detail}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : PREVIEW_THEMES;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const out = typeof args.out === 'string' ? args.out : path.join(path.dirname(file), `${stem(file)}-previews.html`);
      write(out, renderPreview(doc, { themes, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
