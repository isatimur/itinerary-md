// Shared CSS and the fit script. Themes set variables (--bg, --ink, --mute, --acc,
// --acc2, --line, --hf, --bf, --mf) and then restyle the same class names.
// Page sizes scale with --k (page width / 148 mm for the booklet, / 210 mm for the summary).

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
ol,ul{list-style:none}
a{color:inherit;text-decoration-thickness:.06em;text-underline-offset:.15em}
.sheets{background:#d9d9d4;min-height:100vh;display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start;padding:28px 16px}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  background:var(--bg);color:var(--ink);font-family:var(--bf);line-height:1.4;overflow-wrap:anywhere;
  font-size:calc(var(--k) * var(--scale, 1) * 10.4pt);padding:calc(var(--k)*12mm) calc(var(--k)*12mm) calc(var(--k)*8mm);
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 14px 34px rgba(0,0,0,.16)}
.pg-head{flex:none}
.pg-body{flex:1 1 auto;min-height:0;overflow:hidden;position:relative}
.pg-foot{flex:none;display:flex;justify-content:space-between;gap:1em;font-size:.72em;color:var(--mute);padding-top:.8em}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview-pair{display:flex;gap:18px;flex-wrap:wrap;justify-content:center}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c;text-align:center}
.preview figcaption span{color:#5f6368;font-weight:400}

.k-flight,.k-train,.k-transfer{--kc:var(--acc)}
.k-hotel{--kc:var(--acc2)}
.k-meal,.k-activity,.k-note{--kc:var(--mute)}
.items{margin-top:.2em}
.item{display:grid;grid-template-columns:5.7em minmax(0,1fr);column-gap:.9em;padding:.5em 0;break-inside:avoid}
.when{font-family:var(--mf);line-height:1.25;font-size:.92em}
.t-start{display:block;font-size:1.2em;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.t-none{display:block;color:var(--mute);font-size:1.1em}
.t-end{display:block;color:var(--mute);font-variant-numeric:tabular-nums}
.t-end i{font-style:normal;opacity:.7}
.shift{font-size:.72em;font-weight:700;vertical-align:.45em;margin-inline-start:.15em;color:var(--acc)}
.t-endday{display:block;font-size:.76em;color:var(--mute)}
.zone{display:block;font-size:.76em;color:var(--mute)}
.t-dur{display:block;font-size:.78em;color:var(--mute);margin-top:.2em}
.what{min-width:0}
.kind{font-size:.66em;text-transform:uppercase;letter-spacing:.13em;color:var(--kc);font-weight:700;line-height:1.3}
.it{font-family:var(--hf);font-size:1.12em;line-height:1.22;font-weight:var(--hw,600)}
.place,.addr{color:var(--mute);font-size:.9em}
.meta{display:flex;flex-wrap:wrap;gap:.1em 1em;font-size:.84em;margin-top:.25em}
.meta dt{display:inline;color:var(--mute)}
.meta dd{display:inline;margin-inline-start:.3em;font-weight:600}
.note{font-size:.88em;font-style:italic;margin-top:.25em}

.dt{font-family:var(--hf);font-weight:var(--hw,700)}
.dn b{font-weight:700}
.cover-body{display:flex;flex-direction:column}
.c-title{font-family:var(--hf);font-weight:var(--hw,700);line-height:1.02}
.c-sub{margin-top:.6em}
.c-trav{margin-top:.8em;font-size:.95em}
.c-route{margin-top:1.2em}
.c-stats{display:flex;gap:1.6em;margin-top:auto}
.g-row{display:grid;grid-template-columns:2.4em 4.6em minmax(0,1fr);gap:.8em;padding:.42em 0;align-items:baseline}
.g-n{font-family:var(--mf);color:var(--acc);font-weight:700}
.g-d{font-family:var(--mf);font-size:.9em;color:var(--mute)}
.g-t{font-weight:600}
.g-p{display:block;font-weight:400;color:var(--mute);font-size:.92em}
.sec{font-family:var(--hf);font-size:1.25em;font-weight:var(--hw,700);line-height:1.1;margin-bottom:.5em}
.sec+.sec,.blk+.sec,.pk+.sec{margin-top:1.3em}
.bk{display:grid;grid-template-columns:4.6em minmax(0,1fr) auto;gap:.8em;padding:.3em 0;font-size:.92em}
.bk b{font-family:var(--mf)}
.grp{margin-bottom:.9em;break-inside:avoid}
.grp h3{font-size:.7em;text-transform:uppercase;letter-spacing:.14em;color:var(--acc);margin-bottom:.35em}
.pk{display:flex;gap:.6em;align-items:baseline;padding:.12em 0}
.box{flex:none;width:.8em;height:.8em;border:1.5px solid var(--ink);border-radius:2px;transform:translateY(.08em)}
.box.on{background:var(--ink)}
.cols{columns:2;column-gap:1.6em}
.ct{padding:.4em 0;break-inside:avoid}
.ct b{display:block}
.ct span{display:block;font-size:.9em;color:var(--mute)}
.ct .ph{color:var(--ink);font-family:var(--mf);font-weight:600}
.local{margin-top:1.2em;font-size:.84em;color:var(--mute)}
.note-text{font-size:.95em}
.ruled{position:absolute;inset:0;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(var(--k)*8mm - 1px),var(--line) calc(var(--k)*8mm - 1px),var(--line) calc(var(--k)*8mm))}
.sum-days{columns:3;column-gap:1.4em;column-fill:balance}
.sum-day{break-inside:avoid;margin-bottom:.9em}
.sum-day h3{font-family:var(--hf);font-size:1.02em;line-height:1.2;border-bottom:1px solid var(--line);padding-bottom:.2em;margin-bottom:.3em}
.sum-day h3 small{display:block;font-family:var(--bf);font-weight:400;font-size:.82em;color:var(--mute)}
.sum-row{display:grid;grid-template-columns:3.1em minmax(0,1fr);gap:.4em;padding:.12em 0;font-size:.92em;line-height:1.25}
.sum-row time{font-family:var(--mf);font-weight:700;font-variant-numeric:tabular-nums}
.sum-row em{font-style:normal;color:var(--mute)}
.sum-foot{display:flex;flex-wrap:wrap;gap:.3em 1.6em;font-size:.86em;margin-top:.5em;padding-top:.5em;border-top:1px solid var(--line)}
html[dir=rtl] .page,html[dir=rtl] body{--mf:var(--bf)}
html[dir=rtl] *{letter-spacing:0!important;text-transform:none!important}
html[dir=rtl] .when .t-start,html[dir=rtl] .when .t-end,html[dir=rtl] .when .t-dur,html[dir=rtl] .when .zone{direction:ltr;text-align:right;unicode-bidi:isolate}
@media print{
  html,body{margin:0}
  .sheets{display:block;padding:0;background:none;min-height:0}
  .page{box-shadow:none;break-after:page;page-break-after:always}
  .page:last-child{break-after:auto;page-break-after:auto}
}`;

// Shrink each page's text in small steps until its body fits (data-fit="ok").
// A page may set data-max (above 1) to grow short content. Runs again after
// fonts load and before printing.
export const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.page').forEach(function(c){var b=c.querySelector('.pg-body');if(!b)return;var mx=parseFloat(c.getAttribute('data-max')||'1');var s=mx;c.style.setProperty('--scale',String(s));function over(){return b.scrollHeight>b.clientHeight+3||b.scrollWidth>b.clientWidth+3}while(over()&&s>0.4){s=Math.round((s-0.02)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(over())bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

export const PHONE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
ol,ul{list-style:none}
html{-webkit-text-size-adjust:100%}
body.phone{background:var(--bg);color:var(--ink);font-family:var(--bf);font-size:16px;line-height:1.45;min-height:100vh;overflow-wrap:anywhere}
a{color:inherit}
.ph-head{padding:1.4rem 1rem .8rem;max-width:40rem;margin:0 auto}
.ph-title{font-family:var(--hf);font-weight:var(--hw,700);font-size:1.9rem;line-height:1.05}
.ph-range{color:var(--mute);margin-top:.35rem;font-size:.92rem}
.status{margin:.9rem 0 0;padding:.7rem .85rem;border:1px solid var(--line);border-radius:var(--r,10px);font-size:.95rem;display:grid;gap:.25rem}
.status:empty{display:none}
.status .s-row{display:flex;gap:.6rem;align-items:baseline}
.status .s-tag{flex:none;font-family:var(--mf);font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--acc)}
.status .s-row.next .s-tag{color:var(--mute)}
.status .s-what{font-weight:600}
.status .s-when{color:var(--mute);font-size:.85rem;display:block;font-weight:400}
.tabs{position:sticky;top:0;z-index:5;display:flex;gap:.4rem;overflow-x:auto;padding:.5rem .75rem;background:var(--bg);border-bottom:1px solid var(--line);scrollbar-width:none;-webkit-overflow-scrolling:touch}
.tabs::-webkit-scrollbar{display:none}
.tab{flex:none;min-width:3.5rem;min-height:2.9rem;text-align:center;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:var(--r,10px);padding:.3rem .5rem;font:inherit;cursor:pointer}
.tab b{display:block;font-size:1.15rem;line-height:1.1;font-family:var(--mf)}
.tab small{display:block;font-size:.64rem;text-transform:uppercase;letter-spacing:.08em;color:var(--mute)}
.tab[aria-selected=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.tab[aria-selected=true] small{color:inherit;opacity:.8}
.tab.today:not([aria-selected=true]){border-color:var(--acc);box-shadow:inset 0 -3px 0 var(--acc)}
.tab:focus-visible,.pk input:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.panel{padding:1.1rem 1rem 5rem;max-width:40rem;margin:0 auto}
.js .panel[hidden]{display:none}
.panel .pg-head{margin-bottom:.6rem}
.item{grid-template-columns:4.9em minmax(0,1fr);column-gap:.8rem;padding:.75rem 0;border-top:1px solid var(--line)}
.item.is-past{opacity:.5}
.item.is-now{background:color-mix(in srgb,var(--acc) 12%,transparent);box-shadow:-.5rem 0 0 color-mix(in srgb,var(--acc) 12%,transparent),.5rem 0 0 color-mix(in srgb,var(--acc) 12%,transparent);border-radius:2px;border-top-color:var(--acc)}
.item.is-now .when::before{content:attr(data-now);display:block;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);font-weight:700;margin-bottom:.15rem}
.item.is-next .when::before{content:attr(data-next);display:block;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);font-weight:700;margin-bottom:.15rem}
.item.is-next{border-top-color:var(--ink)}
.it{font-size:1.08rem}
.meta{font-size:.85rem}
.meta a{font-weight:600}
.pk{padding:.35rem 0;min-height:2.4rem;align-items:center}
.pk input{flex:none;width:1.35rem;height:1.35rem;accent-color:var(--acc)}
.pk label{flex:1}
.ct{padding:.7rem 0;border-top:1px solid var(--line)}
.ct a.ph{display:inline-block;margin-top:.2rem;font-size:1.05rem}
.foot-note{margin:1.5rem 0 0;font-size:.8rem;color:var(--mute)}
@media print{.tabs,.status{display:none}.js .panel[hidden]{display:block}.panel{padding-bottom:1rem}}
@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
`;
