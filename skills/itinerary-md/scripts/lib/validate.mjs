// Validate a trip document. Zero dependencies: this mirrors schema/itinerary-md.schema.json,
// and test/engine.test.mjs keeps the two in step. Times are checked against the
// real time zone database: a time the clocks skip is an error.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { isTimeZone, parseDate, daysBetween } from './time.mjs';
import { KINDS, resolveTimes } from './trip.mjs';

export const LIMITS = {
  title: 100, subtitle: 140, traveller: 60, dayTitle: 80, place: 120, itemTitle: 120, address: 200,
  ref: 40, contact: 120, map: 500, price: 40, note: 400, notes: 1200, group: 60, packItem: 80,
  docItem: 100, docNote: 160, contactName: 80, role: 60, phone: 40, email: 120,
};
export const MAX = { travellers: 12, days: 31, items: 30, packing: 40, documents: 30, contacts: 12 };
export const REQUIRED = ['trip', 'days'];
export const TOP_FIELDS = ['$schema', 'trip', 'days', 'packing', 'documents', 'contacts', 'notes', 'theme', 'paper', 'lang'];
export const TRIP_FIELDS = ['title', 'subtitle', 'travellers', 'start', 'end', 'tz'];
export const DAY_FIELDS = ['date', 'title', 'place', 'tz', 'items'];
export const ITEM_FIELDS = ['kind', 'title', 'start', 'end', 'tz', 'end_tz', 'place', 'to', 'address', 'ref', 'contact', 'map', 'price', 'note'];
export const CONTACT_FIELDS = ['name', 'role', 'phone', 'email', 'note'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const URL = /^https?:\/\/[^\s<>"]+$/i;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const unknown = (obj, allowed, at) => {
    for (const key of Object.keys(obj)) if (!allowed.includes(key)) errors.push(`${at}unknown field "${key}" (allowed: ${allowed.filter((k) => k !== '$schema').join(', ')})`);
  };
  const text = (obj, key, max, at, required = false) => {
    const v = obj[key];
    if (v === undefined) {
      if (required) errors.push(`${at}"${key}" is required`);
      return;
    }
    if (typeof v !== 'string' || (required && v.trim() === '')) errors.push(`${at}"${key}" must be ${required ? 'non-empty ' : ''}text`);
    else if (charCount(v) > max) errors.push(`${at}"${key}" has ${charCount(v)} characters; the limit is ${max}`);
  };
  const list = (v, max, at) => {
    if (v === undefined) return [];
    if (!Array.isArray(v)) {
      errors.push(`${at} must be a list`);
      return [];
    }
    if (v.length > max) errors.push(`${at} has ${v.length} entries; the limit is ${max}`);
    return v;
  };
  const zone = (obj, key, at) => {
    if (obj[key] === undefined) return;
    if (!isTimeZone(obj[key])) errors.push(`${at}"${key}" is "${obj[key]}"; use an IANA time zone such as "Europe/Lisbon", "Asia/Tokyo" or "America/New_York"`);
  };

  unknown(doc, TOP_FIELDS, '');
  for (const key of REQUIRED) if (doc[key] === undefined) errors.push(`"${key}" is required`);

  // trip
  const trip = doc.trip;
  if (doc.trip !== undefined && !isObj(trip)) errors.push('"trip" must be an object with title, start and end');
  if (isObj(trip)) {
    unknown(trip, TRIP_FIELDS, 'trip: ');
    text(trip, 'title', LIMITS.title, 'trip: ', true);
    text(trip, 'subtitle', LIMITS.subtitle, 'trip: ');
    for (const [i, t] of list(trip.travellers, MAX.travellers, 'trip: "travellers"').entries()) {
      if (typeof t !== 'string' || !t.trim()) errors.push(`trip: travellers[${i}] must be a name`);
      else if (charCount(t) > LIMITS.traveller) errors.push(`trip: travellers[${i}] has ${charCount(t)} characters; the limit is ${LIMITS.traveller}`);
    }
    for (const key of ['start', 'end']) {
      if (trip[key] === undefined) errors.push(`trip: "${key}" is required (YYYY-MM-DD)`);
      else if (!parseDate(trip[key])) errors.push(`trip: "${key}" is "${trip[key]}"; use a real date as YYYY-MM-DD`);
    }
    if (parseDate(trip.start) && parseDate(trip.end) && daysBetween(trip.start, trip.end) < 0) errors.push('trip: "end" is before "start"');
    zone(trip, 'tz', 'trip: ');
  }
  const tripOk = isObj(trip) && parseDate(trip.start) && parseDate(trip.end);
  const tripTz = isObj(trip) && isTimeZone(trip.tz) ? trip.tz : null;

  // days and items
  const days = list(doc.days, MAX.days, '"days"');
  if (Array.isArray(doc.days) && !doc.days.length) errors.push('"days" needs at least one day');
  let prev = null;
  for (const [di, day] of days.entries()) {
    const at = `days[${di}]: `;
    if (!isObj(day)) {
      errors.push(`${at}must be an object with a "date"`);
      continue;
    }
    unknown(day, DAY_FIELDS, at);
    const dateOk = parseDate(day.date);
    if (day.date === undefined) errors.push(`${at}"date" is required (YYYY-MM-DD)`);
    else if (!dateOk) errors.push(`${at}"date" is "${day.date}"; use a real date as YYYY-MM-DD`);
    if (dateOk && prev && daysBetween(prev, day.date) <= 0) errors.push(`${at}${day.date} comes after ${prev}; list days in date order, one entry per date`);
    if (dateOk && tripOk && (daysBetween(trip.start, day.date) < 0 || daysBetween(day.date, trip.end) < 0)) warnings.push(`${at}${day.date} is outside the trip dates ${trip.start} to ${trip.end}`);
    if (dateOk) prev = day.date;
    text(day, 'title', LIMITS.dayTitle, at);
    text(day, 'place', LIMITS.place, at);
    zone(day, 'tz', at);
    const dayTz = isTimeZone(day.tz) ? day.tz : tripTz;
    for (const [ii, item] of list(day.items, MAX.items, `${at}"items"`).entries()) {
      const iat = `days[${di}].items[${ii}]: `;
      if (!isObj(item)) {
        errors.push(`${iat}must be an object with "kind" and "title"`);
        continue;
      }
      unknown(item, ITEM_FIELDS, iat);
      if (item.kind === undefined) errors.push(`${iat}"kind" is required (${KINDS.join(', ')})`);
      else if (!KINDS.includes(item.kind)) errors.push(`${iat}"kind" is "${item.kind}"; use one of: ${KINDS.join(', ')}`);
      text(item, 'title', LIMITS.itemTitle, iat, true);
      for (const key of ['place', 'to']) text(item, key, LIMITS.place, iat);
      for (const key of ['address', 'ref', 'contact', 'map', 'price', 'note']) text(item, key, LIMITS[key], iat);
      for (const key of ['start', 'end']) if (item[key] !== undefined && typeof item[key] !== 'string') errors.push(`${iat}"${key}" must be text such as "09:30"`);
      zone(item, 'tz', iat);
      zone(item, 'end_tz', iat);
      if (typeof item.map === 'string' && !URL.test(item.map)) errors.push(`${iat}"map" must be a web link that starts with https:// (from the user; never make one up)`);
      const zonesOk = (item.tz === undefined || isTimeZone(item.tz)) && (item.end_tz === undefined || isTimeZone(item.end_tz));
      if (dateOk && zonesOk && (item.start === undefined || typeof item.start === 'string') && (item.end === undefined || typeof item.end === 'string')) {
        const r = resolveTimes(item, day.date, dayTz);
        for (const p of r.problems) errors.push(`${iat}${p}`);
        for (const w of r.warnings) warnings.push(`${iat}${w}`);
      }
    }
  }

  // lists
  for (const [i, p] of list(doc.packing, MAX.packing, '"packing"').entries()) {
    if (typeof p === 'string') {
      if (charCount(p) > LIMITS.packItem) errors.push(`packing[${i}] has ${charCount(p)} characters; the limit is ${LIMITS.packItem}`);
    } else if (isObj(p)) {
      unknown(p, ['group', 'items'], `packing[${i}]: `);
      text(p, 'group', LIMITS.group, `packing[${i}]: `);
      for (const [j, it] of list(p.items, MAX.packing, `packing[${i}]: "items"`).entries()) {
        if (typeof it !== 'string') errors.push(`packing[${i}].items[${j}] must be text`);
        else if (charCount(it) > LIMITS.packItem) errors.push(`packing[${i}].items[${j}] has ${charCount(it)} characters; the limit is ${LIMITS.packItem}`);
      }
    } else errors.push(`packing[${i}] must be text or { "group", "items" }`);
  }
  for (const [i, d] of list(doc.documents, MAX.documents, '"documents"').entries()) {
    if (typeof d === 'string') {
      if (charCount(d) > LIMITS.docItem) errors.push(`documents[${i}] has ${charCount(d)} characters; the limit is ${LIMITS.docItem}`);
    } else if (isObj(d)) {
      unknown(d, ['item', 'note', 'done'], `documents[${i}]: `);
      text(d, 'item', LIMITS.docItem, `documents[${i}]: `, true);
      text(d, 'note', LIMITS.docNote, `documents[${i}]: `);
      if (d.done !== undefined && typeof d.done !== 'boolean') errors.push(`documents[${i}]: "done" must be true or false`);
    } else errors.push(`documents[${i}] must be text or { "item", "note", "done" }`);
  }
  for (const [i, c] of list(doc.contacts, MAX.contacts, '"contacts"').entries()) {
    if (!isObj(c)) {
      errors.push(`contacts[${i}] must be an object with a "name"`);
      continue;
    }
    unknown(c, CONTACT_FIELDS, `contacts[${i}]: `);
    text(c, 'name', LIMITS.contactName, `contacts[${i}]: `, true);
    for (const key of ['role', 'phone', 'email']) text(c, key, LIMITS[key], `contacts[${i}]: `);
    text(c, 'note', LIMITS.docNote, `contacts[${i}]: `);
  }
  text(doc, 'notes', LIMITS.notes, '');

  for (const key of ['$schema', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);
  return { errors, warnings };
}
