// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/itinerary-md/scripts/itinerary-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'itinerary-md.mjs');
const ENGINE = path.join(root, 'skills', 'itinerary-md', 'scripts', 'itinerary-md.mjs');
const example = path.join(root, 'examples', 'tokyo-spring.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'itinerary-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const small = { trip: { title: 'T', start: '2026-05-01', end: '2026-05-01', tz: 'UTC' }, days: [{ date: '2026-05-01', items: [{ kind: 'note', title: 'N', start: '09:00' }] }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { trip: { title: '', start: '2026-02-30', end: '2026-03-01' }, days: [], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /\d+ problems/);
  assert.match(bad.stderr, /real date/);
  assert.match(bad.stderr, /"theme" is "neon"/);
  const broken = run(['validate', write('broken.json', '{ "trip": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(small))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings and still exits 0', () => {
  const d = structuredClone(small);
  d.days.push({ date: '2026-06-01' });
  const r = run(['validate', write('warn.json', d)]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: .*outside the trip dates/);
});

test('a skipped time (spring forward) fails with a clear fix', () => {
  const d = structuredClone(small);
  d.trip.tz = 'Europe/Lisbon';
  d.trip.start = d.trip.end = d.days[0].date = '2026-03-29';
  d.days[0].items[0].start = '01:30';
  const r = run(['validate', write('gap.json', d)]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /does not exist in Europe\/Lisbon/);
});

test('render booklet is the default; theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'trip.html');
  const r = run(['render', example, '--theme', 'field', '--paper', 'a4', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /booklet, theme field, paper A4/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="page cover theme-field"/);
  assert.match(html, /@page\{size:210mm 297mm/);
});

test('render summary, phone and ics write the right files', () => {
  for (const [format, check] of [['summary', /class="page summary /], ['phone', /id="trip-data"/], ['ics', /^BEGIN:VCALENDAR/]]) {
    const out = path.join(tmp, `t.${format}`);
    const r = run(['render', example, '--format', format, '--out', out]);
    assert.equal(r.status, 0, r.stderr);
    assert.match(fs.readFileSync(out, 'utf8'), check, format);
  }
  assert.match(run(['render', example, '--format', 'summary', '--paper', 'letter', '--out', path.join(tmp, 's.html')]).stdout, /US Letter/);
});

test('render all writes four files into --out-dir', () => {
  const dir = path.join(tmp, 'all');
  const r = run(['render', example, '--format', 'all', '--out-dir', dir]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['tokyo-spring-booklet.html', 'tokyo-spring-phone.html', 'tokyo-spring-summary.html', 'tokyo-spring.ics']);
  assert.equal(run(['render', example, '--format', 'all', '--out', path.join(tmp, 'x')]).status, 2, '--out with all is a usage error');
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', small);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note-booklet.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('the theme and paper in the file apply when the flags are absent', () => {
  const d = { ...structuredClone(small), theme: 'luxe', paper: 'a4' };
  const input = write('own.json', d);
  assert.equal(run(['render', input]).status, 0);
  const html = fs.readFileSync(path.join(tmp, 'own-booklet.html'), 'utf8');
  assert.match(html, /theme-luxe/);
  assert.match(html, /size:210mm/);
  assert.equal(run(['render', input, '--format', 'summary']).status, 0, 'a4 fits the summary too');
  const a5 = write('a5.json', { ...structuredClone(small), paper: 'a5' });
  assert.equal(run(['render', a5, '--format', 'summary']).status, 0, 'a5 in the file does not break the summary');
});

test('preview renders three themes by default and the chosen ones on request', () => {
  const out = path.join(tmp, 'prev.html');
  assert.equal(run(['preview', example, '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  const r = run(['preview', example, '--themes', 'field,roadtrip', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--format', 'pdf']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--paper', 'letter']).status, 2, 'letter does not fit the booklet');
  assert.equal(run(['render', example, '--format', 'summary', '--paper', 'a5']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
