// Field: an adventure field guide. Condensed caps, serif text, contour lines,
// forest green and one ochre label, like a naturalist's plate book.

const BARK = '#24301e';
const FOREST = '#2e5a3a';
const OCHRE = '#b45f12';
const SHEET = '#e7e9d6';

export default {
  id: 'field',
  label: 'Adventure field guide',
  mood: 'Condensed caps, serif text, contour lines and ochre labels. Ready for mud.',
  fonts: ['Barlow+Condensed:wght@500;600;700', 'Source+Serif+4:ital,wght@0,400;0,600;1,400'],
  themeColor: SHEET,
  css: `
.theme-field{--bg:${SHEET};--ink:${BARK};--mute:#566048;--acc:${OCHRE};--acc2:${FOREST};--line:#b3b99a;--hf:"Barlow Condensed","Arial Narrow",Impact,sans-serif;--bf:"Source Serif 4",Georgia,"Times New Roman",serif;--mf:"Barlow Condensed","Arial Narrow",sans-serif;--hw:700;--r:3px}
.theme-field.page,.theme-field.phone{background-image:repeating-radial-gradient(circle at 92% 6%,transparent 0 .9em,rgba(46,90,58,.11) .9em calc(.9em + 1px)),repeating-radial-gradient(circle at 4% 96%,transparent 0 1.3em,rgba(180,95,18,.1) 1.3em calc(1.3em + 1px))}
.theme-field .pg-foot{font-family:var(--mf);text-transform:uppercase;letter-spacing:.14em;border-top:2px solid ${BARK};margin-top:.6em}
.theme-field .cover-body{background:${FOREST};color:#f1f0e0;margin:calc(var(--k,1)*-12mm) calc(var(--k,1)*-12mm) calc(var(--k,1)*-8mm);padding:calc(var(--k,1)*16mm) calc(var(--k,1)*12mm) calc(var(--k,1)*14mm);background-image:repeating-radial-gradient(circle at 105% 18%,transparent 0 1.1em,rgba(255,255,255,.1) 1.1em calc(1.1em + 1px))}
.theme-field .c-kicker{order:1;font-family:var(--mf);text-transform:uppercase;letter-spacing:.22em;font-weight:600;background:${OCHRE};color:#fff;align-self:flex-start;padding:.25em .8em}
.theme-field .c-title{order:2;font-size:4.2em;text-transform:uppercase;line-height:.88;margin-top:.7em;letter-spacing:.005em}
.theme-field .c-sub{order:3;font-style:italic;font-size:1.15em;margin-top:.8em}
.theme-field .c-trav{order:4;font-family:var(--mf);text-transform:uppercase;letter-spacing:.14em;font-size:.95em;margin-top:1.4em}
.theme-field .c-route{order:5;margin-top:auto;padding-top:1.4em;font-family:var(--mf);text-transform:uppercase;letter-spacing:.1em;font-size:1em;border-top:2px solid rgba(255,255,255,.55)}
.theme-field .c-route li{padding:.12em 0}
.theme-field .c-route li::before{content:"▲ ";color:#f3b567;font-size:.8em}
.theme-field .c-stats{order:6;margin-top:1.4em;font-family:var(--mf);text-transform:uppercase;letter-spacing:.12em}
.theme-field .c-stats b{font-size:2.4em;display:block;line-height:1;color:#f3b567}
.theme-field .sec{font-family:var(--hf);text-transform:uppercase;font-size:1.8em;letter-spacing:.02em;border-bottom:3px solid ${BARK};padding-bottom:.1em}
.theme-field .dn{display:inline-block;background:${OCHRE};color:#fff;font-family:var(--mf);text-transform:uppercase;letter-spacing:.2em;font-weight:600;padding:.2em .8em .2em .7em;font-size:.95em;clip-path:polygon(0 0,100% 0,92% 50%,100% 100%,0 100%)}
.theme-field .dn b{font-size:1.15em;margin-inline-start:.3em}
.theme-field .dt{font-family:var(--hf);text-transform:uppercase;font-size:2.7em;line-height:.92;margin-top:.3em;letter-spacing:.005em}
.theme-field .dd{font-style:italic;margin-top:.45em;font-size:1.02em}
.theme-field .dz{font-style:normal;font-family:var(--mf);text-transform:uppercase;letter-spacing:.1em;color:${FOREST};font-weight:600}
.theme-field .dp{font-family:var(--mf);text-transform:uppercase;letter-spacing:.14em;color:${OCHRE};font-weight:600}
.theme-field .pg-head{border-bottom:3px solid ${BARK};padding-bottom:.7em}
.theme-field .items{margin-top:.3em}
.theme-field .item{border-bottom:1px solid var(--line);padding:.55em 0 .55em .7em;border-inline-start:5px solid var(--kc);margin-top:.3em;background:rgba(255,255,255,.34)}
.theme-field .when{font-family:var(--mf);padding-inline-start:.1em}
.theme-field .t-start{font-size:1.45em;font-weight:700;letter-spacing:.01em}
.theme-field .kind{font-family:var(--mf);font-size:.78em;letter-spacing:.2em}
.theme-field .it{font-size:1.28em;text-transform:uppercase;letter-spacing:.015em;line-height:1.05}
.theme-field .meta dd{font-family:var(--mf);font-size:1.1em;letter-spacing:.04em}
.theme-field .g-row{border-bottom:1px solid var(--line)}
.theme-field .g-t{font-family:var(--hf);text-transform:uppercase;font-size:1.2em;font-weight:600;letter-spacing:.02em}
.theme-field .g-p{font-family:var(--bf);text-transform:none;font-style:italic;letter-spacing:0}
.theme-field .box{border-color:${BARK};border-width:2px}
.theme-field .grp h3{font-family:var(--hf);font-size:.95em;letter-spacing:.2em}
.theme-field .sum-day h3{font-family:var(--hf);text-transform:uppercase;font-size:1.15em;border-bottom:2px solid ${BARK}}
.theme-field .sum-foot b{color:${OCHRE};font-family:var(--hf);text-transform:uppercase;letter-spacing:.1em}
.theme-field .ph-title{text-transform:uppercase;font-size:2.4rem;line-height:.92}
.theme-field .status{background:rgba(255,255,255,.55);border:2px solid ${BARK};border-radius:2px}
.theme-field .tab{border-radius:2px;border:2px solid ${BARK};background:rgba(255,255,255,.4);font-family:var(--hf)}
.theme-field .tab[aria-selected=true]{background:${FOREST};border-color:${FOREST}}
.theme-field .item.is-now{background:rgba(180,95,18,.16)}
`,
};
