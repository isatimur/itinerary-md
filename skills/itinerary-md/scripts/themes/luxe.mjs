// Luxe: black, ivory and brushed gold. High-contrast Garamond italics,
// wide-tracked small caps, a gold hairline frame.

const BLACK = '#0e0e10';
const IVORY = '#efe8d8';
const GOLD = '#c9a867';

export default {
  id: 'luxe',
  label: 'Luxury',
  mood: 'Black, ivory and gold. Garamond italics, wide small caps, hairline frames.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600', 'Jost:wght@300;400;500'],
  themeColor: BLACK,
  dark: true,
  css: `
.theme-luxe{--bg:${BLACK};--ink:${IVORY};--mute:#a69e8c;--acc:${GOLD};--acc2:${GOLD};--line:#38342b;--hf:"Cormorant Garamond","Playfair Display",Georgia,serif;--bf:"Jost","Avenir Next","Helvetica Neue",Arial,sans-serif;--mf:"Jost","Avenir Next","Helvetica Neue",Arial,sans-serif;--hw:500;--r:0}
.theme-luxe.page::after{content:"";position:absolute;inset:calc(var(--k,1)*5mm);border:1px solid ${GOLD};pointer-events:none;opacity:.8}
.theme-luxe.page::before{content:"";position:absolute;inset:calc(var(--k,1)*6.3mm);border:1px solid rgba(201,168,103,.35);pointer-events:none}
.theme-luxe.page{padding:calc(var(--k,1)*14mm) calc(var(--k,1)*14mm) calc(var(--k,1)*10mm)}
.theme-luxe .pg-foot{letter-spacing:.3em;text-transform:uppercase;font-size:.6em;justify-content:center;gap:2em}
.theme-luxe .cover-body{justify-content:center;align-items:center;text-align:center}
.theme-luxe .c-kicker{order:1;letter-spacing:.42em;text-transform:uppercase;font-size:.72em;color:${GOLD};font-weight:400}
.theme-luxe .c-kicker::after{content:"◆";display:block;margin:1.4em auto 1.6em;font-size:.7em}
.theme-luxe .c-title{order:2;font-style:italic;font-weight:500;font-size:3.7em;line-height:.98;letter-spacing:-.01em}
.theme-luxe .c-sub{order:3;letter-spacing:.28em;text-transform:uppercase;font-size:.7em;font-weight:300;margin-top:2em;color:${GOLD}}
.theme-luxe .c-trav{order:4;font-family:var(--hf);font-style:italic;font-size:1.25em;margin-top:2.2em}
.theme-luxe .c-route{order:5;margin-top:1.8em;letter-spacing:.24em;text-transform:uppercase;font-size:.62em;color:var(--mute);line-height:2.1}
.theme-luxe .c-stats{order:6;margin-top:2.6em;gap:2.4em;letter-spacing:.24em;text-transform:uppercase;font-size:.62em;color:var(--mute)}
.theme-luxe .c-stats b{font-family:var(--hf);font-style:italic;font-weight:500;font-size:2.6em;display:block;letter-spacing:0;color:${GOLD};line-height:1}
.theme-luxe .sec{font-style:italic;font-size:2em;font-weight:500;text-align:center;color:${IVORY}}
.theme-luxe .sec::after{content:"";display:block;width:3em;height:1px;background:${GOLD};margin:.45em auto 0}
.theme-luxe .pg-head{text-align:center;padding-bottom:1em}
.theme-luxe .dn{letter-spacing:.42em;text-transform:uppercase;font-size:.66em;color:${GOLD}}
.theme-luxe .dn b{font-family:var(--hf);font-style:italic;font-weight:500;font-size:2.6em;letter-spacing:0;display:block;line-height:1}
.theme-luxe .dt{font-style:italic;font-size:2.15em;font-weight:500;line-height:1;margin-top:.15em}
.theme-luxe .dd{letter-spacing:.2em;text-transform:uppercase;font-size:.68em;margin-top:.9em;color:var(--mute)}
.theme-luxe .dz{color:${GOLD}}
.theme-luxe .dp{font-family:var(--hf);font-style:italic;font-size:1.1em;margin-top:.2em;color:${GOLD}}
.theme-luxe .pg-body{padding:0 calc(var(--k,1)*2mm)}
.theme-luxe .item{border-top:1px solid var(--line);padding:.7em 0;grid-template-columns:5.3em minmax(0,1fr)}
.theme-luxe .items{border-bottom:1px solid var(--line);margin-top:0}
.theme-luxe .t-start{font-family:var(--hf);font-style:italic;font-weight:500;font-size:1.6em;color:${GOLD};letter-spacing:0}
.theme-luxe .kind{letter-spacing:.3em;font-weight:400;font-size:.58em}
.theme-luxe .it{font-style:italic;font-size:1.32em;font-weight:500}
.theme-luxe .place,.theme-luxe .addr{font-weight:300}
.theme-luxe .meta{letter-spacing:.04em;font-size:.78em}
.theme-luxe .meta dt{text-transform:uppercase;letter-spacing:.18em;font-size:.78em;color:${GOLD}}
.theme-luxe .note{font-family:var(--hf);font-size:1.05em}
.theme-luxe .g-n{font-family:var(--hf);font-style:italic;font-size:1.3em}
.theme-luxe .g-row{border-top:1px solid var(--line)}
.theme-luxe .g-t{font-family:var(--hf);font-style:italic;font-size:1.25em;font-weight:500}
.theme-luxe .g-p{font-family:var(--bf);font-style:normal;font-size:.68em;letter-spacing:.14em;text-transform:uppercase}
.theme-luxe .box{border-color:${GOLD};border-radius:0}
.theme-luxe .box.on{background:${GOLD}}
.theme-luxe .grp h3{letter-spacing:.34em;font-weight:400;font-size:.62em}
.theme-luxe .ct b{font-family:var(--hf);font-style:italic;font-size:1.2em;font-weight:500}
.theme-luxe .ct .ph{color:${GOLD}}
.theme-luxe .sum-day h3{font-style:italic;font-weight:500;border-bottom:1px solid ${GOLD};font-size:1.15em}
.theme-luxe .sum-row time{color:${GOLD};font-weight:500}
.theme-luxe .sum-foot b{color:${GOLD};letter-spacing:.2em;text-transform:uppercase;font-size:.8em}
.theme-luxe .ph-title{font-style:italic;font-weight:500;font-size:2.2rem}
.theme-luxe .status{border-color:${GOLD};border-radius:0;background:#17171a}
.theme-luxe .tab{border-radius:0;background:transparent;font-family:var(--bf)}
.theme-luxe .tab b{font-family:var(--hf);font-style:italic;font-size:1.3rem}
.theme-luxe .tab[aria-selected=true]{background:${GOLD};color:${BLACK};border-color:${GOLD}}
.theme-luxe .item.is-now{background:rgba(201,168,103,.14)}
`,
};
