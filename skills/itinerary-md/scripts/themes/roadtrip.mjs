// Road trip: a family road atlas. Highway-sign green, sunshine yellow,
// round type, white cards with colour tabs, a dashed centre line.

const SKY = '#dff0fa';
const NAVY = '#12304a';
const SIGN = '#0c6b45';
const SUN = '#ffc42e';
const RED = '#e5432b';

export default {
  id: 'roadtrip',
  label: 'Family road trip',
  mood: 'Highway-sign green, sunshine yellow, round friendly type and big clear cards.',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:wght@400;600;800'],
  themeColor: SKY,
  css: `
.theme-roadtrip{--bg:${SKY};--ink:${NAVY};--mute:#4d6479;--acc:${RED};--acc2:${SIGN};--line:#b9d6e8;--hf:"Fredoka","Trebuchet MS","Segoe UI",sans-serif;--bf:"Nunito","Trebuchet MS","Segoe UI",sans-serif;--mf:"Fredoka","Trebuchet MS","Segoe UI",sans-serif;--hw:600;--r:14px}
.theme-roadtrip .pg-foot{border-top:3px dashed ${SUN};margin-top:.6em;font-weight:800}
.theme-roadtrip .cover-body{background:${SIGN};color:#fff;border:.3em solid #fff;outline:.2em solid ${SIGN};border-radius:1.2em;padding:calc(var(--k,1)*10mm) calc(var(--k,1)*8mm) calc(var(--k,1)*7mm);margin:calc(var(--k,1)*2mm) calc(var(--k,1)*2mm) 0}
.theme-roadtrip .c-kicker{order:1;font-family:var(--hf);background:${SUN};color:${NAVY};align-self:flex-start;padding:.2em .9em;border-radius:2em;font-weight:600;font-size:.95em}
.theme-roadtrip .c-title{order:2;font-size:3.6em;line-height:.95;margin-top:.5em;font-weight:700}
.theme-roadtrip .c-sub{order:3;font-size:1.2em;font-weight:600;margin-top:.7em;color:#d8f5e5}
.theme-roadtrip .c-trav{order:4;margin-top:1em;font-weight:800;font-size:1em;background:rgba(255,255,255,.16);border-radius:.8em;padding:.45em .8em;align-self:flex-start}
.theme-roadtrip .c-route{order:5;margin-top:1.3em;font-family:var(--hf);font-size:1.12em}
.theme-roadtrip .c-route li{padding:.2em 0 .2em 1.6em;position:relative}
.theme-roadtrip .c-route li::before{content:"";position:absolute;left:0;top:.62em;width:.7em;height:.7em;border-radius:50%;background:${SUN}}
.theme-roadtrip .c-route li+li::after{content:"";position:absolute;left:.3em;top:-.35em;height:.8em;border-left:3px dotted ${SUN}}
.theme-roadtrip .c-stats{order:6;gap:.8em;margin-top:auto;padding-top:1em}
.theme-roadtrip .c-stats span{background:${SUN};color:${NAVY};border-radius:1em;padding:.5em 1em;font-weight:800;text-align:center;font-size:.9em;transform:rotate(-2deg)}
.theme-roadtrip .c-stats span+span{background:#fff;transform:rotate(2deg)}
.theme-roadtrip .c-stats b{font-family:var(--hf);font-size:2em;display:block;line-height:1}
.theme-roadtrip .sec{font-size:1.6em;color:${SIGN}}
.theme-roadtrip .dn{display:inline-flex;align-items:center;gap:.4em;background:${SUN};border:.14em solid ${NAVY};border-radius:.7em .7em 1.6em 1.6em;padding:.1em .8em .15em;font-family:var(--hf);font-weight:600;text-transform:uppercase;letter-spacing:.06em;font-size:.95em}
.theme-roadtrip .dn b{font-size:1.5em;font-weight:700}
.theme-roadtrip .dt{font-family:var(--hf);font-size:2.05em;line-height:1.02;font-weight:700;margin-top:.3em}
.theme-roadtrip .dd{font-weight:800;margin-top:.35em;color:${SIGN}}
.theme-roadtrip .dz{color:var(--mute);font-weight:600}
.theme-roadtrip .dp{font-weight:600;color:var(--mute)}
.theme-roadtrip .pg-head{padding-bottom:.8em}
.theme-roadtrip .items{margin-top:.1em}
.theme-roadtrip .item{background:#fff;border-radius:1em;border-inline-start:.5em solid var(--kc);padding:.6em .8em .6em .7em;margin-bottom:.5em;box-shadow:0 .1em 0 rgba(18,48,74,.12);grid-template-columns:5.2em minmax(0,1fr)}
.theme-roadtrip .k-flight,.theme-roadtrip .k-train,.theme-roadtrip .k-transfer{--kc:${RED}}
.theme-roadtrip .k-hotel{--kc:${SIGN}}
.theme-roadtrip .k-meal{--kc:#e88a00}
.theme-roadtrip .k-activity{--kc:#2f7fd1}
.theme-roadtrip .k-note{--kc:#8a9bb0}
.theme-roadtrip .t-start{font-family:var(--hf);font-size:1.3em;font-weight:600}
.theme-roadtrip .kind{font-family:var(--hf);letter-spacing:.1em;font-weight:600}
.theme-roadtrip .it{font-size:1.18em;font-weight:600}
.theme-roadtrip .note{font-style:normal;font-weight:600;background:#fff4cc;border-radius:.6em;padding:.25em .6em;display:inline-block}
.theme-roadtrip .g-row{background:#fff;border-radius:.8em;padding:.4em .7em;margin-bottom:.35em}
.theme-roadtrip .g-n{font-family:var(--hf);font-size:1.15em;color:${RED}}
.theme-roadtrip .g-t{font-family:var(--hf);font-weight:600}
.theme-roadtrip .box{border-radius:.3em;border-color:${SIGN};border-width:2px}
.theme-roadtrip .box.on{background:${SIGN}}
.theme-roadtrip .grp{background:#fff;border-radius:1em;padding:.6em .8em}
.theme-roadtrip .grp h3{color:${SIGN};font-family:var(--hf);font-size:.85em}
.theme-roadtrip .ct{background:#fff;border-radius:.8em;padding:.5em .8em;margin-bottom:.4em}
.theme-roadtrip .sum-day h3{font-family:var(--hf);background:${SIGN};color:#fff;border-radius:.5em;padding:.25em .6em;border-bottom:0}
.theme-roadtrip .sum-day h3 small{color:#d8f5e5}
.theme-roadtrip .sum-row time{font-family:var(--hf);color:${RED}}
.theme-roadtrip .sum-foot b{color:${RED}}
.theme-roadtrip .ph-title{font-size:2.1rem;line-height:1}
.theme-roadtrip .status{background:#fff;border:0;box-shadow:0 .15rem 0 rgba(18,48,74,.15)}
.theme-roadtrip .tab{background:#fff;border:0;border-radius:1rem;font-family:var(--hf)}
.theme-roadtrip .tab[aria-selected=true]{background:${SIGN};color:#fff}
.theme-roadtrip .item.is-now{background:#fff3c2;box-shadow:0 0 0 .2rem ${SUN}}
.theme-roadtrip .item{border-top:0}
.theme-roadtrip.phone .item{margin-bottom:.6rem;border-radius:1rem}
`,
};
