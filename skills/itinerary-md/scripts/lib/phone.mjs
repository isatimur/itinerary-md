// The offline phone page: one HTML file with day tabs and a now/next highlight.
// It needs no network. Add ?now=2026-04-03T09:00:00Z to the address to test the highlight.

import { esc, langDir } from './text.mjs';
import { THEMES, DEFAULT_THEME } from '../themes/index.mjs';
import { buildTrip } from './trip.mjs';
import { BASE_CSS, PHONE_CSS } from './css.mjs';
import { itemHtml, dayHead, packingHtml, documentsHtml, contactsHtml } from './markup.mjs';
import { pickTheme, fontLink } from './render.mjs';

// Runs on the phone. Reads the data-s / data-e instants on each item and marks
// the item that is on now, the next one and the ones in the past.
const PHONE_SCRIPT = `(function(){
var D=JSON.parse(document.getElementById('trip-data').textContent);
var q=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var fixed=Date.parse(new URLSearchParams(location.search).get('now')||'');
var now=function(){return isNaN(fixed)?Date.now():fixed};
function dur(ms){var m=Math.max(1,Math.round(ms/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60),n=m%60;
if(d)return d+' d'+(h?' '+h+' h':'');if(h)return h+' h'+(n?' '+n+' min':'');return n+' min'}
function clock(ms,tz){try{return new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(ms)}catch(e){return ''}}
function ymd(ms,tz){try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz||undefined,year:'numeric',month:'2-digit',day:'2-digit'}).format(ms)}catch(e){return ''}}
var tabs=q('.tab'),panels=q('.panel');
function show(id,keep){tabs.forEach(function(t){t.setAttribute('aria-selected',String(t.getAttribute('data-p')===id))});
panels.forEach(function(p){p.hidden=p.id!==id});
if(!keep){try{history.replaceState(null,'','#'+id)}catch(e){}window.scrollTo(0,0)}
var t=tabs.filter(function(x){return x.getAttribute('data-p')===id})[0];if(t&&t.scrollIntoView)t.scrollIntoView({inline:'center',block:'nearest'})}
function row(cls,tag,what,when){var r=document.createElement('p');r.className='s-row '+cls;var a=document.createElement('span');a.className='s-tag';a.textContent=tag;
var b=document.createElement('span');b.className='s-what';b.textContent=what;if(when){var w=document.createElement('span');w.className='s-when';w.textContent=when;b.appendChild(w)}r.appendChild(a);r.appendChild(b);return r}
var first=true;
function update(){
var n=now(),items=q('.item[data-s]').map(function(el){return{el:el,s:+el.getAttribute('data-s'),e:el.hasAttribute('data-e')?+el.getAttribute('data-e'):NaN,tz:el.getAttribute('data-tz'),etz:el.getAttribute('data-etz'),t:el.querySelector('.it').textContent,p:el.closest('.panel').id}});
items.sort(function(a,b){return a.s-b.s});
var cur=items.filter(function(i){return i.s<=n&&i.e>n&&i.e-i.s<=43200000}),nx=items.filter(function(i){return i.s>n})[0];
items.forEach(function(i){var c=i.el.classList;c.remove('is-now','is-next','is-past');
if(cur.indexOf(i)>-1)c.add('is-now');else if(i===nx)c.add('is-next');else if(isNaN(i.e)?i.s<=n:i.e<=n)c.add('is-past')});
var st=document.getElementById('status');st.textContent='';
cur.forEach(function(i){st.appendChild(row('now',D.L.now,i.t,D.L.until+' '+clock(i.e,i.etz||i.tz)))});
if(nx)st.appendChild(row('next',D.L.next,nx.t,D.L.in+' '+dur(nx.s-n)+' · '+clock(nx.s,nx.tz)));
else if(items.length&&!cur.length)st.appendChild(row('next',D.L.ended,''));
if(!cur.length&&nx&&nx.s-n>86400000&&n<items[0].s)st.insertBefore(row('next',D.L.before,D.L.in+' '+dur(items[0].s-n)),st.firstChild);
tabs.forEach(function(t){var d=D.days[t.getAttribute('data-p')];if(d)t.classList.toggle('today',ymd(n,d.tz)===d.date)});
if(first){first=false;var h=location.hash.slice(1),pick=(cur[0]||nx||{}).p;
if(!panels.some(function(p){return p.id===h}))h='';
if(!h&&!pick){var td=tabs.filter(function(t){return t.classList.contains('today')})[0];pick=td?td.getAttribute('data-p'):(items.length&&n>items[items.length-1].s?items[items.length-1].p:'d1')}
show(h||pick||'d1',true)}}
tabs.forEach(function(t){t.addEventListener('click',function(){show(t.getAttribute('data-p'))})});
document.documentElement.classList.add('js');
q('input[data-k]').forEach(function(b){var k='itinerary-md:'+D.key+':'+b.getAttribute('data-k');try{var v=localStorage.getItem(k);if(v!==null)b.checked=v==='1'}catch(e){}
b.addEventListener('change',function(){try{localStorage.setItem(k,b.checked?'1':'0')}catch(e){}})});
update();setInterval(update,30000);document.addEventListener('visibilitychange',update);
})();`;

// A short stable key from the title, so each trip keeps its own ticked boxes.
const keyOf = (s) => {
  let h = 0;
  for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h.toString(36);
};

/** Render the phone page. */
export function renderPhone(doc, { theme, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const trip = buildTrip(doc);
  const L = trip.L;
  const tabs = [];
  const panels = [];
  const data = { lang: trip.lang, key: keyOf(`${trip.title}${trip.start}`), L: { now: L.now, next: L.next, in: L.in, until: L.until, ended: L.ended, before: L.before }, days: {} };
  for (const d of trip.days) {
    const id = `d${d.number}`;
    data.days[id] = { date: d.date, tz: d.tz };
    tabs.push(`<button class="tab" role="tab" type="button" data-p="${id}" aria-selected="false" aria-controls="${id}"><small>${esc(d.weekday.slice(0, 3))}</small><b>${esc(d.dayNum)}</b><small>${esc(d.month)}</small></button>`);
    panels.push(`<section class="panel" id="${id}" role="tabpanel" aria-label="${esc(L.day)} ${d.number}">
<header class="pg-head">${dayHead(d, L)}</header>
<ol class="items">${d.items.map((i) => itemHtml(i, L, { links: true })).join('\n')}</ol>
</section>`);
  }
  const extra = (id, tab, title, inner) => {
    tabs.push(`<button class="tab" role="tab" type="button" data-p="${id}" aria-selected="false" aria-controls="${id}"><small>&nbsp;</small><b>${esc(tab)}</b><small>&nbsp;</small></button>`);
    panels.push(`<section class="panel" id="${id}" role="tabpanel" aria-label="${esc(title)}"><h2 class="sec">${esc(title)}</h2>${inner}</section>`);
  };
  if (trip.packing.length) extra('pack', L.pack, L.packing, packingHtml(trip, { interactive: true }));
  if (trip.documents.length) extra('docs', L.docs, L.documents, documentsHtml(trip, { interactive: true }));
  if (trip.contacts.length) extra('sos', L.sos, L.contacts, contactsHtml(trip, { links: true }) + (trip.notes ? `<h2 class="sec" style="margin-top:1.4em">${esc(L.notes)}</h2><p class="note-text" dir="auto">${esc(trip.notes).replace(/\n/g, '<br>')}</p>` : ''));
  else if (trip.notes) extra('notes', L.notes.slice(0, 5), L.notes, `<p class="note-text" dir="auto">${esc(trip.notes).replace(/\n/g, '<br>')}</p>`);
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16)}`);
  return `<!doctype html>
<html lang="${esc(trip.lang)}" dir="${langDir(trip.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="${t.dark ? 'dark' : 'light'}">
<meta name="theme-color" content="${esc(t.themeColor || '#ffffff')}">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>${esc(trip.title)}</title>
${webfonts ? fontLink([t]) : ''}
<style>
${BASE_CSS}
${PHONE_CSS}
${t.css}
</style>
</head>
<body class="phone theme-${t.id}">
<header class="ph-head">
<h1 class="ph-title" dir="auto">${esc(trip.title)}</h1>
<p class="ph-range">${esc(trip.range)}${trip.travellers.length ? ` · ${trip.travellers.map(esc).join(', ')}` : ''}</p>
<div class="status" id="status" aria-live="polite"></div>
</header>
<nav class="tabs" role="tablist" aria-label="${esc(trip.title)}">${tabs.join('')}</nav>
<main>
${panels.join('\n')}
<p class="foot-note">${esc(L.local)}</p>
</main>
<script type="application/json" id="trip-data">${json}</script>
<script>${PHONE_SCRIPT}</script>
</body>
</html>
`;
}

export { THEMES };
