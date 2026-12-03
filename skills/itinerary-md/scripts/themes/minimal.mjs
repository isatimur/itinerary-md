// Minimal: modern, quiet, Swiss. White space, one vermilion accent,
// big day numerals and a monospaced clock.

const INK = '#0d0d0d';
const ACC = '#ff4a1c';

export default {
  id: 'minimal',
  label: 'Modern minimal',
  mood: 'White space, hairlines, one vermilion accent and big day numerals. Calm and exact.',
  fonts: ['Hanken+Grotesk:wght@300;400;600;800', 'DM+Mono:wght@400;500'],
  themeColor: '#fcfcfa',
  css: `
.theme-minimal{--bg:#fcfcfa;--ink:${INK};--mute:#6c6c68;--acc:${ACC};--acc2:${INK};--line:#e3e3de;--hf:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;--bf:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;--mf:"DM Mono",ui-monospace,"SF Mono",Menlo,monospace;--hw:800;--r:2px}
.theme-minimal .pg-foot{border-top:1px solid var(--line);margin-top:.6em;font-family:var(--mf)}
.theme-minimal .cover-body{justify-content:flex-end}
.theme-minimal .c-kicker{order:1;font-family:var(--mf);font-size:.85em;color:var(--mute);margin-bottom:auto;padding-top:.3em;border-top:3px solid ${INK};padding-top:.8em}
.theme-minimal .c-title{order:2;font-size:4.2em;letter-spacing:-.045em;line-height:.9;margin-top:1.2em}
.theme-minimal .c-title::after{content:"";display:block;width:2.4em;height:.14em;background:${ACC};margin-top:.3em}
.theme-minimal .c-sub{order:3;font-size:1.25em;font-weight:300;margin-top:1em;max-width:22em}
.theme-minimal .c-trav{order:4;font-family:var(--mf);font-size:.82em;color:var(--mute)}
.theme-minimal .c-route{order:5;font-family:var(--mf);font-size:.82em;margin-top:2em;border-top:1px solid var(--line);padding-top:.7em;display:flex;flex-wrap:wrap;gap:.2em 1.4em}
.theme-minimal .c-route li::before{content:"○ ";color:${ACC}}
.theme-minimal .c-stats{order:6;margin-top:1.6em;font-family:var(--mf);font-size:.85em;color:var(--mute)}
.theme-minimal .c-stats b{font-family:var(--hf);font-size:2.6em;font-weight:800;color:${INK};display:block;line-height:1;letter-spacing:-.04em}
.theme-minimal .sec{font-size:1.9em;letter-spacing:-.03em}
.theme-minimal .dn{font-family:var(--mf);font-size:.8em;color:var(--mute);text-transform:uppercase;letter-spacing:.14em;display:flex;align-items:flex-end;gap:.6em}
.theme-minimal .dn b{font-family:var(--hf);font-size:6.4em;line-height:.74;letter-spacing:-.06em;color:${ACC};font-weight:800;margin-top:.1em}
.theme-minimal .pg-head{padding-bottom:.9em;border-bottom:3px solid ${INK}}
.theme-minimal .dt{font-size:1.9em;letter-spacing:-.03em;line-height:1.05;margin-top:.5em}
.theme-minimal .dd{font-family:var(--mf);font-size:.88em;margin-top:.5em;color:var(--mute)}
.theme-minimal .dp{font-weight:600;margin-top:.1em}
.theme-minimal .item{border-top:1px solid var(--line);padding:.6em 0}
.theme-minimal .items{margin-top:0}
.theme-minimal .item:first-child{border-top:0}
.theme-minimal .it{letter-spacing:-.015em;font-size:1.1em}
.theme-minimal .kind{font-family:var(--mf);font-weight:500;letter-spacing:.08em}
.theme-minimal .t-start{letter-spacing:-.03em;font-weight:500}
.theme-minimal .g-n{color:${ACC}}
.theme-minimal .g-row{border-top:1px solid var(--line)}
.theme-minimal .box{border-radius:50%}
.theme-minimal .grp h3{font-family:var(--mf);font-weight:500}
.theme-minimal .sum-day h3{border-bottom:2px solid ${INK};font-weight:800}
.theme-minimal .sum-foot b{color:${ACC}}
.theme-minimal .ph-title{letter-spacing:-.04em;font-size:2.3rem;line-height:.95}
.theme-minimal .status{border:0;border-left:4px solid ${ACC};border-radius:0;background:#f2f2ee}
.theme-minimal .tab{border-radius:2px;border-color:transparent;background:#f2f2ee}
.theme-minimal .tab[aria-selected=true]{background:${INK};color:#fff}
`,
};
