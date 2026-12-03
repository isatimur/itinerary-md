// The calendar file (.ics, RFC 5545). Every timed item becomes an event with real
// UTC instants, so any calendar shows it at the right local time. Items with no
// time become all-day events, except notes. Nothing is added that the user did not give.

import { buildTrip } from './trip.mjs';
import { addDays } from './time.mjs';

const pad = (n) => String(n).padStart(2, '0');

/** An instant as 20260403T071500Z. */
export function icsStamp(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}

/** Escape text for an iCalendar value. */
export function icsText(s) {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

/** Fold a line at 75 octets, never inside a UTF-8 character. */
export function fold(line) {
  const out = [];
  let cur = '';
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > limit) {
      out.push(cur);
      cur = '';
      bytes = 0;
      limit = 74;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const dateOnly = (date) => date.replaceAll('-', '');

/** Build the calendar text for a trip document. Lines end with CRLF. */
export function renderIcs(doc) {
  const trip = buildTrip(doc);
  const L = trip.L;
  const stamp = icsStamp(Date.UTC(...trip.start.split('-').map((v, i) => (i === 1 ? Number(v) - 1 : Number(v)))));
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//itinerary-md//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(trip.title)}`];
  for (const day of trip.days) {
    for (const item of day.items) {
      if (!item.times && item.kind === 'note') continue;
      const route = [item.place, item.to].filter(Boolean).join(' → ');
      const desc = [
        L[item.kind] || item.kind,
        route,
        item.address,
        item.ref && `${L.ref}: ${item.ref}`,
        item.contact && `${L.contact}: ${item.contact}`,
        item.price && `${L.price}: ${item.price}`,
        item.map && `${L.map}: ${item.map}`,
        item.note,
      ].filter(Boolean).join('\n');
      lines.push('BEGIN:VEVENT', `UID:${trip.start}-d${day.number}-i${item.index + 1}@itinerary-md`, `DTSTAMP:${stamp}`);
      const t = item.times;
      if (t) {
        lines.push(`DTSTART:${icsStamp(t.startMs)}`);
        if (t.endMs !== undefined) lines.push(`DTEND:${icsStamp(t.endMs)}`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${dateOnly(day.date)}`, `DTEND;VALUE=DATE:${dateOnly(addDays(day.date, 1))}`);
      }
      lines.push(`SUMMARY:${icsText(item.title)}`);
      const where = item.address || item.place;
      if (where) lines.push(`LOCATION:${icsText(where)}`);
      if (desc) lines.push(`DESCRIPTION:${icsText(desc)}`);
      if (item.map) lines.push(`URL:${item.map.replace(/[\r\n]/g, '')}`);
      lines.push(`CATEGORIES:${icsText(L[item.kind] || item.kind)}`, 'END:VEVENT');
    }
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
