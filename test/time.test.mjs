// Time core: real IANA zones, daylight saving, overnight changes and durations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { offsetMinutes, localToUtc, offsetLabel, parseDate, addDays, daysBetween, formatDuration, isTimeZone, splitStamp, zoneCity } from '../skills/itinerary-md/scripts/lib/time.mjs';
import { resolveTimes } from '../skills/itinerary-md/scripts/lib/trip.mjs';

const utc = (s) => Date.parse(s);

test('offsets: whole, half and quarter hours, with and without daylight saving', () => {
  assert.equal(offsetMinutes(utc('2026-01-15T12:00:00Z'), 'Asia/Tokyo'), 540);
  assert.equal(offsetMinutes(utc('2026-01-15T12:00:00Z'), 'Asia/Kolkata'), 330);
  assert.equal(offsetMinutes(utc('2026-01-15T12:00:00Z'), 'Asia/Kathmandu'), 345);
  assert.equal(offsetMinutes(utc('2026-01-15T12:00:00Z'), 'America/New_York'), -300);
  assert.equal(offsetMinutes(utc('2026-07-15T12:00:00Z'), 'America/New_York'), -240);
  assert.equal(offsetMinutes(utc('2026-07-15T12:00:00Z'), 'Europe/Lisbon'), 60);
  assert.equal(offsetLabel(utc('2026-01-15T12:00:00Z'), 'Asia/Kolkata'), 'GMT+5:30');
  assert.equal(offsetLabel(utc('2026-01-15T12:00:00Z'), 'UTC'), 'GMT');
  assert.equal(offsetLabel(utc('2026-07-15T12:00:00Z'), 'America/New_York'), 'GMT-4');
});

test('zones: known and unknown names', () => {
  assert.ok(isTimeZone('Europe/Lisbon'));
  assert.ok(isTimeZone('UTC'));
  assert.ok(!isTimeZone('Mars/Olympus'));
  assert.ok(!isTimeZone(''));
  assert.ok(!isTimeZone(undefined));
  assert.equal(zoneCity('America/New_York'), 'New York');
});

test('wall clock to instant: normal times', () => {
  assert.deepEqual(localToUtc('2026-03-26', '10:55', 'Europe/London'), { ms: utc('2026-03-26T10:55:00Z'), status: 'ok' });
  assert.deepEqual(localToUtc('2026-03-27', '08:40', 'Asia/Tokyo'), { ms: utc('2026-03-26T23:40:00Z'), status: 'ok' });
});

test('spring forward: a skipped time is reported, in Lisbon and New York', () => {
  assert.equal(localToUtc('2026-03-29', '01:30', 'Europe/Lisbon').status, 'gap');
  assert.equal(localToUtc('2026-03-29', '00:59', 'Europe/Lisbon').status, 'ok');
  assert.equal(localToUtc('2026-03-29', '02:00', 'Europe/Lisbon').status, 'ok');
  assert.equal(localToUtc('2026-03-08', '02:30', 'America/New_York').status, 'gap');
});

test('fall back: a repeated time is reported and read as the first one', () => {
  const lisbon = localToUtc('2026-10-25', '01:30', 'Europe/Lisbon');
  assert.equal(lisbon.status, 'ambiguous');
  assert.equal(lisbon.ms, utc('2026-10-25T00:30:00Z'));
  const ny = localToUtc('2026-11-01', '01:30', 'America/New_York');
  assert.equal(ny.status, 'ambiguous');
  assert.equal(ny.ms, utc('2026-11-01T05:30:00Z'));
});

test('date helpers', () => {
  assert.deepEqual(parseDate('2026-02-28'), { y: 2026, m: 2, d: 28 });
  assert.equal(parseDate('2026-02-29'), null);
  assert.equal(parseDate('2026-13-01'), null);
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
  assert.equal(addDays('2026-01-01', -1), '2025-12-31');
  assert.equal(daysBetween('2026-03-26', '2026-03-30'), 4);
  assert.deepEqual(splitStamp('2026-04-03T07:15'), { date: '2026-04-03', time: '07:15' });
  assert.deepEqual(splitStamp('07:15'), { date: null, time: '07:15' });
  assert.equal(splitStamp('24:00'), null);
  assert.equal(splitStamp('7:15'), null);
});

test('durations read in plain words', () => {
  assert.equal(formatDuration(45), '45 min');
  assert.equal(formatDuration(120), '2 h');
  assert.equal(formatDuration(835), '13 h 55 min');
});

const flight = (extra) => ({ kind: 'flight', title: 'F', ...extra });

test('overnight flight London to Tokyo: lands the next day, 12 h 45 min', () => {
  const { times, problems } = resolveTimes(flight({ start: '10:55', end: '2026-03-27T08:40', end_tz: 'Asia/Tokyo' }), '2026-03-26', 'Europe/London');
  assert.deepEqual(problems, []);
  assert.equal(times.minutes, 765);
  assert.equal(times.shift, 1);
  assert.equal(times.endDate, '2026-03-27');
  assert.equal(offsetLabel(times.endMs, times.endTz), 'GMT+9');
});

test('a bare end time finds the next time it occurs, even across midnight', () => {
  const { times } = resolveTimes({ kind: 'transfer', title: 'Night bus', start: '22:30', end: '05:30' }, '2026-04-04', 'America/Santiago');
  assert.equal(times.shift, 1);
  assert.equal(times.endDate, '2026-04-05');
});

test('the night the clocks go back: Chile, the bus ride is 8 hours, not 7', () => {
  const { times } = resolveTimes({ kind: 'transfer', title: 'Night bus', start: '22:30', end: '05:30' }, '2026-04-04', 'America/Santiago');
  assert.equal(times.minutes, 480);
});

test('the night the clocks go forward: Vienna to Zurich, 9 h 30 min, not 10 h 30', () => {
  const { times } = resolveTimes(flight({ kind: 'train', start: '23:10', end: '09:40', end_tz: 'Europe/Zurich' }), '2026-03-28', 'Europe/Vienna');
  assert.equal(times.minutes, 570);
  assert.equal(times.shift, 1);
});

test('crossing the date line: Auckland to Honolulu lands the day before', () => {
  const { times } = resolveTimes(flight({ start: '02:00', end: '11:00', tz: 'Pacific/Auckland', end_tz: 'Pacific/Honolulu' }), '2026-06-10', null);
  assert.equal(times.shift, -1);
  assert.equal(times.endDate, '2026-06-09');
  assert.equal(times.minutes, 420);
});

test('a drive into the next zone: Portland to Boise, 6 h 30 min', () => {
  const { times } = resolveTimes({ kind: 'transfer', title: 'Drive', start: '08:30', end: '16:00', end_tz: 'America/Boise' }, '2026-07-11', 'America/Los_Angeles');
  assert.equal(times.minutes, 390);
  assert.equal(times.endTz, 'America/Boise');
});

test('hotel stays count nights', () => {
  const { times } = resolveTimes({ kind: 'hotel', title: 'H', start: '15:00', end: '2026-03-30T11:00' }, '2026-03-27', 'Asia/Tokyo');
  assert.equal(times.shift, 3);
});

test('problems: no zone, skipped time, end before start, bad text', () => {
  assert.match(resolveTimes({ kind: 'note', title: 'x', start: '09:00' }, '2026-03-27', null).problems.join(), /no time zone/);
  assert.match(resolveTimes({ kind: 'note', title: 'x', start: '01:30' }, '2026-03-29', 'Europe/Lisbon').problems.join(), /does not exist/);
  assert.match(resolveTimes({ kind: 'note', title: 'x', start: '2026-03-27T09:00', end: '2026-03-27T08:00' }, '2026-03-27', 'UTC').problems.join(), /not after/);
  assert.match(resolveTimes({ kind: 'note', title: 'x', start: '9am' }, '2026-03-27', 'UTC').problems.join(), /HH:MM/);
  assert.match(resolveTimes({ kind: 'note', title: 'x', end: '09:00' }, '2026-03-27', 'UTC').problems.join(), /needs a "start"/);
  assert.match(resolveTimes({ kind: 'note', title: 'x', start: '01:30' }, '2026-10-25', 'Europe/Lisbon').warnings.join(), /happens twice/);
});
