// Luggage: a vintage luggage tag. Kraft paper, typewriter details, a red rubber
// stamp for each day and a die-cut tag for the cover.

const KRAFT = '#e8d7b2';
const TAG = '#f8efdb';
const INK = '#2a1b0f';
const RED = '#a5301c';
const NAVY = '#1e3a5a';

export default {
  id: 'luggage',
  label: 'Vintage luggage tag',
  mood: 'Kraft paper, typewriter type and a red day stamp. Worn, warm, well travelled.',
  fonts: ['Abril+Fatface', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  themeColor: KRAFT,
  css: `
.theme-luggage{--bg:${KRAFT};--ink:${INK};--mute:#6b5638;--acc:${RED};--acc2:${NAVY};--line:#b9a37b;--hf:"Abril Fatface","Playfair Display",Georgia,serif;--bf:"Courier Prime","Courier New",ui-monospace,monospace;--mf:"Courier Prime","Courier New",ui-monospace,monospace;--hw:400;--r:3px}
.theme-luggage.page{background-image:radial-gradient(rgba(110,75,30,.09) 1px,transparent 1.3px);background-size:5px 5px}
.theme-luggage.page::after{content:"";position:absolute;inset:calc(var(--k,1)*4.5mm);border:1.5px dashed rgba(90,58,24,.5);pointer-events:none}
.theme-luggage .pg-foot{border-top:1px solid var(--line);margin-top:.6em;letter-spacing:.08em;text-transform:uppercase}
.theme-luggage .pg-body.cover-body{margin:calc(var(--k,1)*5mm) calc(var(--k,1)*3mm) 0;padding:calc(var(--k,1)*25mm) calc(var(--k,1)*8mm) calc(var(--k,1)*8mm);background:${TAG};clip-path:polygon(16% 0,84% 0,100% 6%,100% 100%,0 100%,0 6%);text-align:center;align-items:center}
.theme-luggage .cover-body::before{content:"";position:absolute;top:2.6%;left:50%;width:1.7em;height:1.7em;margin-left:-.85em;border-radius:50%;background:${KRAFT};box-shadow:inset 0 0 0 .24em #9a7842}
.theme-luggage .c-kicker{order:2;margin-top:0;letter-spacing:.3em;text-transform:uppercase;font-weight:700;font-size:.82em;color:${NAVY}}
.theme-luggage .c-title{order:3;font-size:3.05em;line-height:.96;color:${RED};text-transform:uppercase;margin-top:.3em}
.theme-luggage .c-sub{order:4;font-style:italic;font-size:1.02em;margin-top:.9em}
.theme-luggage .c-trav{order:5;margin-top:1em;letter-spacing:.14em;text-transform:uppercase;font-size:.78em;border-top:1px dashed ${INK};border-bottom:1px dashed ${INK};padding:.6em 0;width:100%}
.theme-luggage .c-route{order:6;margin-top:1.1em;font-size:.95em;line-height:1.7}
.theme-luggage .c-route li{display:inline}
.theme-luggage .c-route li+li::before{content:"  ✈  ";color:${RED}}
.theme-luggage .c-stats{order:7;justify-content:center;gap:1.1em;margin-top:auto;padding:1.4em 0 .8em}
.theme-luggage .c-stats span{display:grid;place-items:center;width:6.6em;height:6.6em;border:2px solid ${RED};border-radius:50%;color:${RED};text-transform:uppercase;font-size:.6em;letter-spacing:.06em;line-height:1.1;transform:rotate(-6deg)}
.theme-luggage .c-stats span+span{transform:rotate(5deg);color:${NAVY};border-color:${NAVY}}
.theme-luggage .c-stats b{display:block;font-family:var(--hf);font-size:2.3em;font-weight:400;line-height:1}
.theme-luggage .sec{font-size:1.5em;color:${RED};text-transform:uppercase}
.theme-luggage .pg-head{padding:calc(var(--k,1)*2mm) calc(var(--k,1)*3mm) 0}
.theme-luggage .pg-body{padding:0 calc(var(--k,1)*3mm)}
.theme-luggage .dn{display:inline-block;border:2px solid ${RED};color:${RED};padding:.1em .6em .15em;text-transform:uppercase;letter-spacing:.2em;font-weight:700;font-size:.9em;transform:rotate(-3deg);border-radius:3px;margin-bottom:.5em}
.theme-luggage .dn b{font-family:var(--hf);font-size:1.5em;font-weight:400;letter-spacing:0;margin-inline-start:.2em}
.theme-luggage .dt{font-family:var(--hf);font-weight:400;font-size:2em;line-height:1;text-transform:uppercase}
.theme-luggage .dd{margin-top:.5em;font-weight:700;color:${NAVY}}
.theme-luggage .dz{font-weight:400;color:var(--mute)}
.theme-luggage .dp{font-style:italic;color:var(--mute)}
.theme-luggage .item{border-top:1px dashed var(--line);padding:.55em 0}
.theme-luggage .items{border-bottom:1px dashed var(--line);margin-top:.9em}
.theme-luggage .kind{display:inline-block;border:1px solid var(--kc);padding:0 .45em;border-radius:2px;margin-bottom:.2em}
.theme-luggage .it{text-transform:uppercase;letter-spacing:.01em}
.theme-luggage .t-start{color:${NAVY}}
.theme-luggage .g-row{border-bottom:1px dotted var(--line)}
.theme-luggage .g-t{font-weight:700}
.theme-luggage .box{border-radius:0;border-color:${INK}}
.theme-luggage .grp h3{border-bottom:1px solid ${RED};padding-bottom:.2em}
.theme-luggage .ct{border-bottom:1px dotted var(--line)}
.theme-luggage .sum-day h3{font-family:var(--hf);font-weight:400;text-transform:uppercase;border-bottom:2px solid ${RED}}
.theme-luggage .sum-foot b{color:${RED}}
.theme-luggage.phone{background-image:radial-gradient(rgba(110,75,30,.09) 1px,transparent 1.3px);background-size:5px 5px}
.theme-luggage .ph-title{text-transform:uppercase;color:${RED};font-weight:400}
.theme-luggage .status{background:${TAG};border:2px dashed #9a7842}
.theme-luggage .tabs{background:${KRAFT};border-bottom:2px dashed #9a7842}
.theme-luggage .tab{background:${TAG};border-radius:3px}
.theme-luggage .tab[aria-selected=true]{background:${RED};border-color:${RED};color:${TAG}}
.theme-luggage .item.is-now{background:rgba(165,48,28,.1)}
`,
};
