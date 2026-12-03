// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and format;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBooklet, renderSummary, renderPreview } from '../skills/itinerary-md/scripts/lib/render.mjs';
import { renderPhone } from '../skills/itinerary-md/scripts/lib/phone.mjs';
import { renderIcs } from '../skills/itinerary-md/scripts/lib/ics.mjs';
import { validate } from '../skills/itinerary-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/itinerary-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A trip with the same text in every free-text field. */
function attackDoc(t) {
  return {
    trip: { title: t, subtitle: t, travellers: [t], start: '2026-05-01', end: '2026-05-02', tz: 'Europe/Lisbon' },
    days: [{
      date: '2026-05-01', title: t, place: t,
      items: [
        { kind: 'hotel', title: t, start: '10:00', end: '2026-05-02T11:00', place: t, to: t, address: t, ref: t, contact: t, price: t, note: t },
        { kind: 'flight', title: t, start: '12:00', end: '13:00', map: 'https://maps.example.com/p?q=1&x="onmouseover="alert(1)' },
      ],
    }],
    packing: [t, { group: t, items: [t] }],
    documents: [t, { item: t, note: t }],
    contacts: [{ name: t, role: t, phone: t, email: t, note: t }],
    notes: t,
  };
}

/** The only scripts are ours; no tag carries an on* handler; no injected tags. */
function assertSafe(html, label, scripts) {
  assert.equal((html.match(/<script\b/gi) || []).length, scripts, `${label}: scripts`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b [^>]*on[a-z]+=/i, `${label}: injected bold tag with a handler`);
  assert.doesNotMatch(html, /<[a-z][^>]*\s(href|src|action)="\s*javascript:/i, `${label}: javascript: URL in a tag`);
}

/** Count real VEVENT lines. Text from the user is escaped onto one line, so it never starts a line. */
const eventLines = (ics) => ics.split('\r\n').filter((l) => l === 'BEGIN:VEVENT').length;

test('attack strings in every field, theme and format are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = attackDoc(attack);
    doc.days[0].items[1].map = 'https://maps.example.com/p?q=1';
    for (const theme of THEME_IDS) {
      for (const paper of ['a5', 'a4']) assertSafe(renderBooklet(doc, { theme, paper }), `booklet/${theme}/${paper}: ${attack}`, 1);
      assertSafe(renderSummary(doc, { theme }), `summary/${theme}: ${attack}`, 1);
      assertSafe(renderPhone(doc, { theme }), `phone/${theme}: ${attack}`, 2);
    }
    assertSafe(renderPreview(doc), `preview: ${attack}`, 1);
  }
});

test('a hostile map link is refused by validate and never becomes a link', () => {
  for (const map of ['javascript:alert(1)', 'https://x.example.com/"onmouseover="alert(1)', 'https://x.example.com/ onclick=alert(1)', 'data:text/html,<script>']) {
    const doc = attackDoc('x');
    doc.days[0].items[1].map = map;
    assert.ok(validate(doc).errors.some((e) => /"map"/.test(e)), map);
    assertSafe(renderPhone(doc), `phone map ${map}`, 2);
    assert.doesNotMatch(renderPhone(doc), /href="javascript:/i);
  }
});

test('the phone link attributes cannot break out of their quotes', () => {
  const doc = attackDoc('x');
  doc.days[0].items[1].map = 'https://maps.example.com/p?q=a&b=c';
  doc.contacts[0].phone = '+1 555 0100" onclick="alert(1)';
  doc.contacts[0].email = 'a@example.com" onclick="alert(1)';
  const html = renderPhone(doc);
  assertSafe(html, 'phone links', 2);
  assert.match(html, /href="https:\/\/maps\.example\.com\/p\?q=a&amp;b=c"/);
  assert.match(html, /href="tel:\+[\d]+"/);
  assert.doesNotMatch(html, /href="mailto:/, 'an email with quotes is not linked');
});

test('the lang attribute and zone names cannot break out of their quotes', () => {
  const doc = attackDoc('x');
  doc.lang = 'en" onload="alert(1)';
  assert.ok(validate(doc).errors.some((e) => /"lang"/.test(e)));
  assertSafe(renderBooklet(doc), 'lang', 1);
  assert.match(renderBooklet(doc), /lang="en&quot; onload=&quot;alert\(1\)"/);
});

test('calendar text cannot inject new events or properties', () => {
  const doc = attackDoc('x\r\nBEGIN:VEVENT\r\nSUMMARY:fake');
  const ics = renderIcs(doc);
  assert.equal(eventLines(ics), 2, 'only the real events');
  assert.doesNotMatch(ics, /^SUMMARY:fake/m);
  assert.deepEqual(ics.split('\r\n').filter((l) => /^(SUMMARY|DESCRIPTION|LOCATION):/.test(l) === false && /^[A-Z-]+[:;]/.test(l) === false && l !== '' && !l.startsWith(' ')), []);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\r\n', ';', ',', '\\', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup or calendar lines', () => {
  const SEED = 20261203;
  const CASES = 150;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = attackDoc(text(10));
    doc.days[0].items[0].note = text(30);
    doc.notes = text(40);
    doc.days[0].items[1].map = undefined;
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderBooklet(doc, { theme }), `booklet ${i}`, 1);
      assertSafe(renderPhone(doc, { theme }), `phone ${i}`, 2);
      assertSafe(renderSummary(doc, { theme }), `summary ${i}`, 1);
      const ics = renderIcs(doc);
      assert.equal(eventLines(ics), 2, 'two events only');
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
