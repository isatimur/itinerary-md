// Turn a trip document into a model the renderers share: every timed item gets
// real instants (UTC ms), its local wall times, a day shift (+1, -1) and a duration.

import { splitStamp, localToUtc, localDate, addDays, daysBetween, offsetLabel, formatDuration, zoneCity } from './time.mjs';
import { labelsFor, safeLocale } from './labels.mjs';

export const KINDS = ['flight', 'train', 'hotel', 'activity', 'meal', 'transfer', 'note'];

/**
 * Resolve one item's times. Returns { problems, warnings, times } where times is
 * null for an untimed item. Problems are messages without a path prefix.
 */
export function resolveTimes(item, dayDate, dayTz) {
  const problems = [];
  const warnings = [];
  if (item.start === undefined) {
    if (item.end !== undefined) problems.push('"end" needs a "start"');
    return { problems, warnings, times: null };
  }
  const s = splitStamp(item.start);
  if (!s) {
    problems.push(`"start" is "${item.start}"; use "HH:MM" (24-hour) or "YYYY-MM-DDTHH:MM"`);
    return { problems, warnings, times: null };
  }
  const tz = item.tz || dayTz;
  if (!tz) {
    problems.push('has a time but no time zone; add "tz" to the item, its day or the trip, such as "Europe/Lisbon"');
    return { problems, warnings, times: null };
  }
  const sDate = s.date || dayDate;
  const st = localToUtc(sDate, s.time, tz);
  if (st.status === 'gap') problems.push(`"start" ${s.time} does not exist in ${tz} on ${sDate}: the clocks go forward then. Check the time.`);
  if (st.status === 'ambiguous') warnings.push(`"start" ${s.time} happens twice in ${tz} on ${sDate} (the clocks go back); read as the first one`);
  if (s.date && s.date !== dayDate) warnings.push(`starts on ${s.date} but is listed under the day ${dayDate}`);
  const times = { tz, date: sDate, start: s.time, startMs: st.ms };
  if (item.end !== undefined) {
    const e = splitStamp(item.end);
    const endTz = item.end_tz || tz;
    if (!e) {
      problems.push(`"end" is "${item.end}"; use "HH:MM" (24-hour) or "YYYY-MM-DDTHH:MM"`);
      return { problems, warnings, times };
    }
    let en = null;
    let eDate = e.date;
    if (eDate) en = localToUtc(eDate, e.time, endTz);
    else {
      // A bare time: the first moment after the start, from the day before to
      // the day after. Covers overnight trips and flights that land "yesterday".
      for (const k of [-1, 0, 1]) {
        const c = localToUtc(addDays(sDate, k), e.time, endTz);
        if (c.ms > st.ms) {
          en = c;
          eDate = addDays(sDate, k);
          break;
        }
      }
    }
    if (!en || en.ms <= st.ms) {
      problems.push(`"end" is not after "start" (${item.start} ${tz} to ${item.end} ${endTz}); give the full date as "YYYY-MM-DDTHH:MM"`);
      return { problems, warnings, times };
    }
    if (en.status === 'gap') problems.push(`"end" ${e.time} does not exist in ${endTz} on ${eDate}: the clocks go forward then. Check the time.`);
    if (en.status === 'ambiguous') warnings.push(`"end" ${e.time} happens twice in ${endTz} on ${eDate}; read as the first one`);
    const endDate = localDate(en.ms, endTz);
    Object.assign(times, {
      endTz, end: e.time, endMs: en.ms, endDate,
      shift: daysBetween(sDate, endDate),
      minutes: Math.round((en.ms - st.ms) / 60000),
    });
  }
  return { problems, warnings, times };
}

const asList = (v) => (Array.isArray(v) ? v : []);

/** Build the render model. Assumes the document passed validate(). */
export function buildTrip(doc) {
  const lang = doc.lang || 'en';
  const locale = safeLocale(lang);
  const L = labelsFor(lang);
  const trip = doc.trip;
  const dateFmt = (date, opts) => {
    const [y, m, d] = date.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }).format(new Date(Date.UTC(y, m - 1, d)));
  };
  const range = (() => {
    const [a, b] = [trip.start, trip.end].map((s) => {
      const [y, m, d] = s.split('-').map(Number);
      return new Date(Date.UTC(y, m - 1, d));
    });
    const f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
    return a.getTime() === b.getTime() ? f.format(a) : f.formatRange(a, b);
  })();
  const days = asList(doc.days).map((day, di) => {
    const tz = day.tz || trip.tz || null;
    const items = asList(day.items).map((item, ii) => {
      const { times } = resolveTimes(item, day.date, tz);
      const out = { ...item, index: ii, times };
      if (times) {
        times.startLabel = offsetLabel(times.startMs, times.tz);
        times.showStartTz = times.tz !== tz;
        if (times.endMs !== undefined) {
          times.endLabel = offsetLabel(times.endMs, times.endTz);
          times.showEndTz = times.endTz !== times.tz || times.showStartTz;
          if (item.kind === 'hotel' && times.shift >= 1) times.nights = times.shift;
          else times.duration = formatDuration(times.minutes);
          times.endDayLabel = times.shift ? dateFmt(times.endDate, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
        }
      }
      return out;
    });
    const [y, m, d] = day.date.split('-').map(Number);
    const firstMs = items.find((i) => i.times)?.times.startMs ?? Date.UTC(y, m - 1, d, 12);
    return {
      index: di,
      number: di + 1,
      date: day.date,
      title: day.title || '',
      place: day.place || '',
      tz,
      tzLabel: tz ? offsetLabel(firstMs, tz) : '',
      tzCity: tz ? zoneCity(tz) : '',
      weekday: dateFmt(day.date, { weekday: 'long' }),
      short: dateFmt(day.date, { weekday: 'short', day: 'numeric' }),
      long: dateFmt(day.date, { weekday: 'long', day: 'numeric', month: 'long' }),
      medium: dateFmt(day.date, { weekday: 'short', day: 'numeric', month: 'short' }),
      dayNum: dateFmt(day.date, { day: 'numeric' }),
      month: dateFmt(day.date, { month: 'short' }),
      items,
    };
  });
  const packing = [];
  const loose = [];
  for (const p of asList(doc.packing)) {
    if (typeof p === 'string') loose.push(p);
    else packing.push({ group: p.group || '', items: asList(p.items) });
  }
  if (loose.length) packing.unshift({ group: '', items: loose });
  const documents = asList(doc.documents).map((d) => (typeof d === 'string' ? { item: d } : d));
  return {
    lang, locale, L,
    title: trip.title,
    subtitle: trip.subtitle || '',
    travellers: asList(trip.travellers),
    start: trip.start,
    end: trip.end,
    range,
    nights: daysBetween(trip.start, trip.end),
    year: trip.start.slice(0, 4),
    startDay: dateFmt(trip.start, { day: 'numeric' }),
    startMonth: dateFmt(trip.start, { month: 'short' }),
    endDay: dateFmt(trip.end, { day: 'numeric' }),
    endMonth: dateFmt(trip.end, { month: 'short' }),
    days,
    packing,
    documents,
    contacts: asList(doc.contacts),
    notes: doc.notes || '',
  };
}
