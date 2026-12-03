// Engine tests: validation, outputs (booklet, summary, phone, calendar), direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/itinerary-md/scripts/lib/validate.mjs';
import { renderBooklet, renderSummary, renderPreview } from '../skills/itinerary-md/scripts/lib/render.mjs';
import { renderPhone } from '../skills/itinerary-md/scripts/lib/phone.mjs';
import { renderIcs, fold, icsText } from '../skills/itinerary-md/scripts/lib/ics.mjs';
import { buildTrip } from '../skills/itinerary-md/scripts/lib/trip.mjs';
import { textDir, langDir, esc } from '../skills/itinerary-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/itinerary-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/itinerary-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const tokyo = () => load('tokyo-spring.json');
const mini = () => ({
  trip: { title: 'Day out', start: '2026-05-01', end: '2026-05-01', tz: 'Europe/Lisbon' },
  days: [{ date: '2026-05-01', items: [{ kind: 'activity', title: 'Walk', start: '10:00', end: '11:30' }] }],
});

test('there are at least five examples, one Portuguese, and every one is valid without warnings', () => {
  assert.ok(examples.length >= 5);
  assert.ok(examples.some((f) => load(f).lang?.startsWith('pt')));
  for (const f of examples) assert.deepEqual(validate(load(f)), { errors: [], warnings: [] }, f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(mini()), { errors: [], warnings: [] });
  assert.match(validate({ days: [] }).errors.join(), /"trip" is required/);
  assert.match(validate({ ...mini(), colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...mini(), theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...mini(), paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...mini(), lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  const long = mini();
  long.trip.title = 'x'.repeat(101);
  assert.match(validate(long).errors.join(), /101 characters; the limit is 100/);
});

test('validate: times, zones, dates, links', () => {
  const bad = (mutate) => {
    const d = mini();
    mutate(d);
    return validate(d).errors.join(' | ');
  };
  assert.match(bad((d) => { d.days[0].items[0].tz = 'Mars/Base'; }), /IANA time zone/);
  assert.match(bad((d) => { d.trip.tz = undefined; }), /no time zone/);
  assert.match(bad((d) => { d.days[0].items[0].start = '25:00'; }), /HH:MM/);
  assert.match(bad((d) => { d.days[0].items[0].kind = 'spaceship'; }), /"kind" is "spaceship"/);
  assert.match(bad((d) => { d.days[0].items[0].map = 'javascript:alert(1)'; }), /https/);
  assert.match(bad((d) => { d.days[0].date = '2026-02-30'; }), /real date/);
  assert.match(bad((d) => { d.days.push({ date: '2026-05-01' }); }), /date order/);
  assert.match(bad((d) => { d.days[0].items[0].start = '2026-03-29T01:30'; d.days[0].items[0].tz = 'Europe/Lisbon'; }), /does not exist/);
  const out = mini();
  out.days.push({ date: '2026-06-01' });
  assert.match(validate(out).warnings.join(), /outside the trip dates/);
});

test('limits count characters, not UTF-16 units', () => {
  const d = mini();
  d.trip.title = '🌱'.repeat(100);
  assert.deepEqual(validate(d).errors, []);
  d.trip.title = '🌱'.repeat(101);
  assert.equal(validate(d).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/itinerary-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/itinerary-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/itinerary-md.schema.json to skills/itinerary-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.required, REQUIRED);
  const item = s.$defs.item.properties;
  const day = s.$defs.day.properties;
  const trip = s.properties.trip.properties;
  const contact = s.properties.contacts.items.properties;
  const doc = s.properties.documents.items.oneOf[1].properties;
  const pack = s.properties.packing.items.oneOf[1].properties;
  const expected = {
    title: trip.title, subtitle: trip.subtitle, traveller: trip.travellers.items, dayTitle: day.title, place: day.place,
    itemTitle: item.title, address: item.address, ref: item.ref, contact: item.contact, map: item.map, price: item.price,
    note: item.note, notes: s.properties.notes, group: pack.group, packItem: pack.items.items, docItem: doc.item, docNote: doc.note,
    contactName: contact.name, role: contact.role, phone: contact.phone, email: contact.email,
  };
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(expected[k].maxLength, max, k);
  assert.equal(item.place.maxLength, LIMITS.place);
  assert.deepEqual(item.kind.enum, ['flight', 'train', 'hotel', 'activity', 'meal', 'transfer', 'note']);
  assert.deepEqual(Object.keys(item).sort(), ['address', 'contact', 'end', 'end_tz', 'kind', 'map', 'note', 'place', 'price', 'ref', 'start', 'title', 'to', 'tz'].sort());
});

test('trip model: local times, day shifts, durations, nights', () => {
  const trip = buildTrip(tokyo());
  const fly = trip.days[0].items[1].times;
  assert.equal(fly.start, '10:55');
  assert.equal(fly.end, '08:40');
  assert.equal(fly.shift, 1);
  assert.equal(fly.duration, '12 h 45 min');
  assert.equal(fly.showEndTz, true);
  assert.equal(fly.endLabel, 'GMT+9');
  const hotel = trip.days[1].items[1].times;
  assert.equal(hotel.nights, 3);
  assert.equal(trip.nights, 4);
  const home = trip.days[4].items[2].times;
  assert.equal(home.endLabel, 'GMT+1', 'London is on summer time on 30 March 2026');
  assert.equal(trip.days[0].tzLabel, 'GMT');
});

test('booklet: every page the right size, a multiple of four pages, theme class, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of ['a5', 'a4']) {
      const html = renderBooklet(tokyo(), { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      const pages = (html.match(/<section class="page /g) || []).length;
      assert.equal(pages % 4, 0, `${theme}/${paper}: ${pages} pages`);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Tokyo in blossom<\/title>/);
    }
  }
  const html = renderBooklet(tokyo());
  assert.equal((html.match(/class="page day /g) || []).length, 5, 'one page per day');
  assert.match(html, /class="page pack /);
  assert.match(html, /class="page docs /);
  assert.match(html, /<span class="shift">\+1<\/span>/);
  assert.match(html, /12 h 45 min/);
  assert.match(html, /3 nights/);
});

test('summary: one page, A4 or letter', () => {
  for (const paper of ['a4', 'letter']) {
    const html = renderSummary(tokyo(), { paper });
    assert.equal((html.match(/<section class="page /g) || []).length, 1);
    assert.match(html, new RegExp(`size:${PAPERS[paper].w}mm`));
  }
  assert.throws(() => renderSummary(tokyo(), { paper: 'a5' }), /unknown paper/);
  assert.throws(() => renderBooklet(tokyo(), { paper: 'letter' }), /unknown paper/);
});

test('phone page: day tabs, instants, now/next script, no network needed with --no-webfonts', () => {
  const html = renderPhone(tokyo(), { theme: 'field', webfonts: false });
  assert.equal((html.match(/role="tab"/g) || []).length, 5 + 3, 'five days plus pack, docs, sos');
  assert.match(html, /data-s="1774522500000"/);
  assert.match(html, /data-e="1774568400000" data-etz="Asia\/Tokyo"/);
  assert.match(html, /id="trip-data"/);
  assert.match(html, /URLSearchParams\(location\.search\)\.get\('now'\)/);
  assert.doesNotMatch(html, /https?:\/\/(?!example)[^"' <]*fonts\./);
  assert.doesNotMatch(html, /<link[^>]+stylesheet/);
  assert.match(renderPhone(tokyo()), /fonts\.googleapis/);
});

test('phone page: the now/next script marks the right items (run in a sandbox)', async () => {
  const html = renderPhone(tokyo(), { webfonts: false });
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const data = html.match(/id="trip-data">([\s\S]*?)<\/script>/)[1];
  const classes = new Map();
  const mkItem = (s, e, tz, title, panel) => {
    const set = new Set();
    return {
      set, hasAttribute: (k) => (k === 'data-e' ? e != null : false),
      getAttribute: (k) => ({ 'data-s': String(s), 'data-e': String(e), 'data-tz': tz, 'data-etz': tz }[k] ?? null),
      querySelector: () => ({ textContent: title }), closest: () => ({ id: panel }),
      classList: { add: (...c) => c.forEach((x) => set.add(x)), remove: (...c) => c.forEach((x) => set.delete(x)), toggle() {} },
    };
  };
  const items = [
    mkItem(Date.parse('2026-03-28T08:00:00+09:00'), Date.parse('2026-03-28T09:30:00+09:00'), 'Asia/Tokyo', 'Breakfast', 'd3'),
    mkItem(Date.parse('2026-03-28T11:00:00+09:00'), Date.parse('2026-03-28T13:00:00+09:00'), 'Asia/Tokyo', 'Temple', 'd3'),
    mkItem(Date.parse('2026-03-28T19:00:00+09:00'), null, 'Asia/Tokyo', 'Dinner', 'd3'),
  ];
  const statusKids = [];
  const status = { set textContent(v) { statusKids.length = 0; }, appendChild: (k) => statusKids.push(k), insertBefore: (k) => statusKids.unshift(k), get firstChild() { return null; } };
  const tab = (id) => ({ getAttribute: (k) => (k === 'data-p' ? id : null), setAttribute() {}, addEventListener() {}, classList: { toggle() {}, contains: () => false }, scrollIntoView() {} });
  const el = () => ({ className: '', appendChild(c) { (this.kids ||= []).push(c); }, set textContent(v) { this.text = v; }, get textContent() { return this.text; } });
  const doc = {
    getElementById: (id) => (id === 'trip-data' ? { textContent: data } : status),
    querySelectorAll: (sel) => (sel === '.item[data-s]' ? items : sel === '.tab' ? [tab('d3')] : sel === '.panel' ? [{ id: 'd3', hidden: false }] : []),
    createElement: el, documentElement: { classList: { add() {} } }, addEventListener() {},
  };
  const run = (nowIso) => {
    const sandbox = { document: doc, location: { search: `?now=${nowIso}`, hash: '' }, URLSearchParams, history: { replaceState() {} }, window: { scrollTo() {} }, Intl, Date, JSON, Math, isNaN, localStorage: { getItem: () => null, setItem() {} }, setInterval() {}, addEventListener() {} };
    vm.runInNewContext(script, sandbox);
    return items.map((i) => [...i.set].join(''));
  };
  // 11:30 in Tokyo is 02:30 UTC. Use Z times: a "+" in a query string reads as a space.
  assert.deepEqual(run('2026-03-28T02:30:00Z'), ['is-past', 'is-now', 'is-next'], 'during the temple visit');
  assert.deepEqual(run('2026-03-28T01:00:00Z'), ['is-past', 'is-next', ''], 'between breakfast and the temple');
  assert.deepEqual(run('2026-03-28T13:00:00Z'), ['is-past', 'is-past', 'is-past'], 'after dinner');
  void classes;
});

test('calendar: real UTC instants, escaping, folding, no invented events', () => {
  const ics = renderIcs(tokyo());
  assert.match(ics, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.match(ics, /DTSTART:20260326T105500Z\r\nDTEND:20260326T234000Z/, 'London to Tokyo');
  assert.match(ics, /DTSTART:20260330T041000Z\r\nDTEND:20260330T160000Z/, 'Tokyo to London after the UK clocks change');
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, (ics.match(/END:VEVENT/g) || []).length);
  const timed = tokyo().days.flatMap((d) => d.items).filter((i) => i.kind !== 'note' || i.start);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, timed.length, 'one event per item, notes without a time left out');
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, `line over 75 octets: ${line}`);
  assert.equal(icsText('a,b;c\nd\\e'), 'a\\,b\\;c\\nd\\\\e');
  const folded = fold(`SUMMARY:${'é'.repeat(80)}`);
  assert.ok(folded.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  assert.equal(folded.replace(/\r\n /g, ''), `SUMMARY:${'é'.repeat(80)}`);
  const d = mini();
  d.days[0].items.push({ kind: 'hotel', title: 'Inn' });
  assert.match(renderIcs(d), /DTSTART;VALUE=DATE:20260501\r\nDTEND;VALUE=DATE:20260502/);
});

test('preview: the cover and first day of each chosen theme', () => {
  const html = renderPreview(tokyo());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  for (const id of ['luggage', 'minimal', 'luxe']) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(tokyo(), { themes: ['field'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const ar = load('cairo-weekend.json');
  assert.deepEqual(validate(ar).errors, []);
  const html = renderBooklet(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /عطلة نهاية الأسبوع في القاهرة/);
  assert.match(renderPhone(ar), /<html lang="ar" dir="rtl"/);
  assert.match(renderIcs(ar), /SUMMARY:رحلة من دبي إلى القاهرة/);
  const jp = mini();
  jp.trip.title = '春の東京';
  jp.days[0].items[0].title = '浅草寺を歩く';
  assert.match(renderBooklet(jp), /浅草寺を歩く/);
  const ru = mini();
  ru.trip.title = 'Выходные в Казани';
  assert.match(renderSummary(ru), /Выходные в Казани/);
});

test('Portuguese labels and dates', () => {
  const html = renderBooklet(load('douro-weekend.json'));
  assert.match(html, /<html lang="pt-PT"/);
  assert.match(html, /Dia/);
  assert.match(html, /sexta-feira/);
  assert.match(html, /Alojamento/);
  assert.match(html, /2 noites/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(t.fonts.length >= 2, `${id}: a type pairing`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  const families = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(families).size, 5, 'each theme has its own type pairing');
});
