// Time zone arithmetic with no dependencies. Uses the IANA database that ships
// with Node (Intl). Wall-clock times are always read in a named zone, so
// overnight flights, zone crossings and daylight-saving changes come out right.

const fmtCache = new Map();

function wallFormat(tz) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    fmtCache.set(tz, f);
  }
  return f;
}

/** True when tz is a time zone Node knows, such as "Europe/Lisbon" or "UTC". */
export function isTimeZone(tz) {
  if (typeof tz !== 'string' || !tz.trim()) return false;
  try {
    wallFormat(tz);
    return true;
  } catch {
    return false;
  }
}

/** Wall-clock parts of an instant in a zone. */
export function wallParts(ms, tz) {
  const p = {};
  for (const { type, value } of wallFormat(tz).formatToParts(new Date(ms))) p[type] = Number(value);
  return { y: p.year, m: p.month, d: p.day, h: p.hour === 24 ? 0 : p.hour, mi: p.minute };
}

/** Offset of a zone from UTC at an instant, in minutes (Tokyo: 540). */
export function offsetMinutes(ms, tz) {
  const w = wallParts(ms, tz);
  const asUtc = Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi);
  return Math.round((asUtc - Math.floor(ms / 60000) * 60000) / 60000);
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATETIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/;

/** "2026-03-29" to { y, m, d }, or null when the date does not exist. */
export function parseDate(s) {
  const m = DATE.exec(String(s ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

/** "07:15" to { h, mi }, or null. */
export function parseTime(s) {
  const m = TIME.exec(String(s ?? ''));
  return m ? { h: Number(m[1]), mi: Number(m[2]) } : null;
}

/**
 * Split an item time. "07:15" has no date; "2026-04-03T07:15" has one.
 * Returns { date, time } (date may be null), or null when the text is not a time.
 */
export function splitStamp(s) {
  const str = String(s ?? '');
  const dt = DATETIME.exec(str);
  if (dt) return parseDate(dt[1]) && parseTime(dt[2]) ? { date: dt[1], time: dt[2] } : null;
  return parseTime(str) ? { date: null, time: str } : null;
}

/** Add whole days to "YYYY-MM-DD". */
export function addDays(date, n) {
  const { y, m, d } = parseDate(date);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Whole days from date a to date b. */
export function daysBetween(a, b) {
  const p = parseDate(a);
  const q = parseDate(b);
  return Math.round((Date.UTC(q.y, q.m - 1, q.d) - Date.UTC(p.y, p.m - 1, p.d)) / 86400000);
}

/**
 * The instant of a wall-clock time in a zone.
 * status "ok"; "gap" when the clocks skip that time (spring forward), and ms is
 * the time shifted forward by the gap; "ambiguous" when it happens twice
 * (autumn back), and ms is the first of the two.
 */
export function localToUtc(date, time, tz) {
  const { y, m, d } = parseDate(date);
  const { h, mi } = parseTime(time);
  const naive = Date.UTC(y, m - 1, d, h, mi);
  const offsets = new Set([-36, -12, 0, 12, 36].map((hrs) => offsetMinutes(naive + hrs * 3600000, tz)));
  const hits = [];
  for (const o of offsets) {
    const ms = naive - o * 60000;
    const w = wallParts(ms, tz);
    if (w.y === y && w.m === m && w.d === d && w.h === h && w.mi === mi && !hits.includes(ms)) hits.push(ms);
  }
  hits.sort((a, b) => a - b);
  if (hits.length === 1) return { ms: hits[0], status: 'ok' };
  if (hits.length > 1) return { ms: hits[0], status: 'ambiguous' };
  const before = offsetMinutes(naive - 36 * 3600000, tz);
  return { ms: naive - before * 60000, status: 'gap' };
}

/** "YYYY-MM-DD" of an instant in a zone. */
export function localDate(ms, tz) {
  const w = wallParts(ms, tz);
  return `${w.y}-${String(w.m).padStart(2, '0')}-${String(w.d).padStart(2, '0')}`;
}

/** "GMT+9", "GMT-3:30" or "GMT" for a zone at an instant. */
export function offsetLabel(ms, tz) {
  const o = offsetMinutes(ms, tz);
  if (o === 0) return 'GMT';
  const a = Math.abs(o);
  return `GMT${o < 0 ? '-' : '+'}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`;
}

/** The place part of a zone name: "America/New_York" to "New York". */
export function zoneCity(tz) {
  return String(tz).split('/').pop().replace(/_/g, ' ');
}

/** Minutes to "13 h 55 min", "45 min" or "2 h". */
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
