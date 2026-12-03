// HTML fragments shared by the booklet, the summary and the phone page.
// Every piece of user text goes through esc() here.

import { esc } from './text.mjs';
import { zoneCity } from './time.mjs';

const SAFE_URL = /^https?:\/\/[^\s<>"']+$/i;

/** A map link shortened for print: "maps.example.com/p/abc", at most 46 characters. */
export function shortUrl(url) {
  const s = String(url).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  return s.length > 46 ? `${s.slice(0, 45)}…` : s;
}

/** A phone number reduced to what a tel: link accepts, or '' when nothing is left. */
export function telHref(phone) {
  const digits = String(phone ?? '').replace(/[^\d+]/g, '');
  return /\d{3}/.test(digits) ? `tel:${digits}` : '';
}

/** The time column of an item. */
export function whenHtml(item, L, extra = '') {
  const t = item.times;
  if (!t) return `<div class="when"${extra}><span class="t-none">—</span></div>`;
  let h = `<span class="t-start">${esc(t.start)}</span>`;
  if (t.showStartTz) h += `<span class="zone">${esc(zoneCity(t.tz))} ${esc(t.startLabel)}</span>`;
  if (t.endMs !== undefined) {
    const shift = t.shift ? `<span class="shift">${t.shift > 0 ? '+' : '−'}${Math.abs(t.shift)}</span>` : '';
    h += `<span class="t-end"><i>→</i> ${esc(t.end)}${shift}</span>`;
    if (t.endDayLabel) h += `<span class="t-endday">${esc(t.endDayLabel)}</span>`;
    if (t.showEndTz) h += `<span class="zone">${esc(zoneCity(t.endTz))} ${esc(t.endLabel)}</span>`;
    const span = t.nights ? `${t.nights} ${t.nights === 1 ? L.night : L.nights}` : t.duration;
    h += `<span class="t-dur">${esc(span)}</span>`;
  }
  return `<div class="when"${extra}>${h}</div>`;
}

/** One item, as a list entry. With links on, map and contact become real links. */
export function itemHtml(item, L, { links = false } = {}) {
  const t = item.times;
  const attrs = t ? ` data-s="${t.startMs}"${t.endMs !== undefined ? ` data-e="${t.endMs}" data-etz="${esc(t.endTz)}"` : ''} data-tz="${esc(t.tz)}"` : '';
  const route = item.place || item.to
    ? `<p class="place" dir="auto">${esc(item.place || '')}${item.place && item.to ? ' → ' : item.to ? '→ ' : ''}${esc(item.to || '')}</p>`
    : '';
  const meta = [];
  if (item.ref) meta.push(`<div><dt>${esc(L.ref)}</dt><dd dir="auto">${esc(item.ref)}</dd></div>`);
  if (item.contact) meta.push(`<div><dt>${esc(L.contact)}</dt><dd dir="auto">${esc(item.contact)}</dd></div>`);
  if (item.price) meta.push(`<div><dt>${esc(L.price)}</dt><dd dir="auto">${esc(item.price)}</dd></div>`);
  if (item.map && SAFE_URL.test(item.map)) {
    const label = esc(shortUrl(item.map));
    meta.push(`<div><dt>${esc(L.map)}</dt><dd>${links ? `<a href="${esc(item.map)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label}</dd></div>`);
  }
  return `<li class="item k-${esc(item.kind)}"${attrs}>
${whenHtml(item, L, links ? ` data-now="${esc(L.now)}" data-next="${esc(L.next)}"` : '')}
<div class="what"><p class="kind">${esc(L[item.kind] || item.kind)}</p><h3 class="it" dir="auto">${esc(item.title)}</h3>${route}${item.address ? `<p class="addr" dir="auto">${esc(item.address)}</p>` : ''}${meta.length ? `<dl class="meta">${meta.join('')}</dl>` : ''}${item.note ? `<p class="note" dir="auto">${esc(item.note)}</p>` : ''}</div>
</li>`;
}

/** The head of a day: number, title, date, zone, place. */
export function dayHead(day, L) {
  return `<p class="dn"><span>${esc(L.day)}</span> <b>${day.number}</b></p>
<h2 class="dt" dir="auto">${esc(day.title || day.long)}</h2>
<p class="dd">${esc(day.long)}${day.tzCity ? ` · <span class="dz">${esc(day.tzCity)} ${esc(day.tzLabel)}</span>` : ''}</p>${day.place ? `
<p class="dp" dir="auto">${esc(day.place)}</p>` : ''}`;
}

/** The packing list as groups of boxes. Interactive on the phone page. */
export function packingHtml(trip, { interactive = false } = {}) {
  let n = 0;
  return trip.packing
    .map((g) => `<div class="grp">${g.group ? `<h3 dir="auto">${esc(g.group)}</h3>` : ''}${g.items
      .map((it) => {
        const id = `pk${n++}`;
        return interactive
          ? `<div class="pk"><input type="checkbox" id="${id}" data-k="${id}"><label for="${id}" dir="auto">${esc(it)}</label></div>`
          : `<div class="pk"><span class="box"></span><span dir="auto">${esc(it)}</span></div>`;
      })
      .join('')}</div>`)
    .join('');
}

export function documentsHtml(trip, { interactive = false } = {}) {
  return trip.documents
    .map((d, i) => {
      const note = d.note ? ` <span class="dnote" dir="auto">· ${esc(d.note)}</span>` : '';
      if (interactive) {
        return `<div class="pk"><input type="checkbox" id="dc${i}" data-k="dc${i}"${d.done ? ' checked data-done="1"' : ''}><label for="dc${i}" dir="auto">${esc(d.item)}${note}</label></div>`;
      }
      return `<div class="pk"><span class="box${d.done ? ' on' : ''}"></span><span dir="auto">${esc(d.item)}${note}</span></div>`;
    })
    .join('');
}

export function contactsHtml(trip, { links = false } = {}) {
  return trip.contacts
    .map((c) => {
      const tel = links ? telHref(c.phone) : '';
      const phone = c.phone ? (tel ? `<a class="ph" href="${esc(tel)}">${esc(c.phone)}</a>` : `<span class="ph">${esc(c.phone)}</span>`) : '';
      const mail = c.email ? (links && /^[^\s<>"'@]+@[^\s<>"'@]+$/.test(c.email) ? `<span><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></span>` : `<span>${esc(c.email)}</span>`) : '';
      return `<div class="ct"><b dir="auto">${esc(c.name)}</b>${c.role ? `<span dir="auto">${esc(c.role)}</span>` : ''}${phone}${mail}${c.note ? `<span dir="auto">${esc(c.note)}</span>` : ''}</div>`;
    })
    .join('');
}
