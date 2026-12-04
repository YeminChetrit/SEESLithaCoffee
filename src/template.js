/**
 * Gabarit du loader : styles (Shadow DOM) et machine à café en SVG.
 * La machine reproduit la Litha Espresso : corps noir, panneau latéral argenté,
 * écran au liseré vert lumineux, trémie à grains, bec double, bac et verre.
 */

export const GLASS_HEIGHT = 72; // hauteur (unités SVG) de la zone remplie
export const GLASS_TOP = 222;

export const STYLES = `
[hidden]{display:none!important}
:host{
  display:none;
  --lce-green:#005f33;--lce-glow:#34e3a4;
  --lce-bg:#fbf6ec;--lce-text:#2b1b10;--lce-backdrop:rgba(8,22,15,.7);
  --lce-coffee:#3a1d0c;--lce-crema:#c68a4e;--lce-foam:transparent;
  --lce-fill:0;--lce-dur:.5s;--lce-ease:ease-out;
}
:host([open]){
  display:block;position:fixed;inset:0;z-index:var(--lce-z,2147483000);
  font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
*{box-sizing:border-box}

.backdrop{
  position:absolute;inset:0;display:grid;place-items:center;padding:16px;
  background:var(--lce-backdrop);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);
  animation:lce-fade .25s ease-out;
}
:host([closing]) .backdrop{animation:lce-fade .25s ease-in reverse forwards}

.dialog{
  position:relative;width:min(100%,340px);max-height:100%;overflow:auto;
  padding:22px 20px 20px;border-radius:22px;text-align:center;
  background:var(--lce-bg);color:var(--lce-text);
  box-shadow:0 24px 70px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.08);
  animation:lce-pop .35s cubic-bezier(.2,.9,.3,1.2);
}
.dialog:focus{outline:none}
.dialog:focus-visible{outline:3px solid var(--lce-green);outline-offset:3px}

.icon{
  position:absolute;top:10px;width:36px;height:36px;display:grid;place-items:center;padding:0;
  border:0;border-radius:50%;background:transparent;color:var(--lce-text);font-size:28px;line-height:1;cursor:pointer;
}
.icon:hover{background:color-mix(in srgb,var(--lce-green) 14%,transparent)}
.icon:focus-visible{outline:3px solid var(--lce-green);outline-offset:1px}
.close{right:10px}
.sound{left:10px}
.sound svg{width:20px;height:20px}
.sound .off{display:block}.sound .on{display:none}
.sound[aria-pressed="true"] .off{display:none}.sound[aria-pressed="true"] .on{display:block}

.machine{display:block;margin:0 auto;height:min(46vh,290px);width:auto;aspect-ratio:260/322;max-width:100%}
.machine .glow{animation:lce-glow 2.4s ease-in-out infinite alternate}
.machine .logo-script{font-family:"Segoe Script","Brush Script MT","Snell Roundhand","Lucida Handwriting",cursive;font-style:italic}
.machine .logo-caps{font-family:"Arial Narrow",Arial,Helvetica,sans-serif;font-weight:700}

.fill{
  transform:translateY(calc((1 - var(--lce-fill)) * ${GLASS_HEIGHT}px));
  transition:transform var(--lce-dur) var(--lce-ease);
}
.screen-bar{
  transform-box:fill-box;transform-origin:0 50%;transform:scaleX(var(--lce-fill));
  transition:transform var(--lce-dur) var(--lce-ease);
}
.coffee-body{fill:var(--lce-coffee)}
.coffee-crema{fill:var(--lce-crema)}
.coffee-foam{fill:var(--lce-foam)}
.stream line{stroke:var(--lce-crema);stroke-width:3;stroke-linecap:round;stroke-dasharray:7 5}
.stream{opacity:0;transition:opacity .3s}
[data-state="running"] .stream{opacity:1}
[data-state="running"] .stream line{animation:lce-flow .45s linear infinite}

.steam path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;opacity:0}
.warm .steam path{animation:lce-steam 2.6s ease-in infinite}
.warm .steam path:nth-child(2){animation-delay:.8s}
.warm .steam path:nth-child(3){animation-delay:1.6s}
.bean-fall{opacity:0}
[data-state="running"] .bean-fall{animation:lce-bean 1.1s ease-in infinite}
[data-state="running"] .bean-fall.b2{animation-delay:.55s}
[data-state="ready"] .cup{transform-origin:114px 294px;animation:lce-bounce .6s ease-out}

.title{margin:14px 0 4px;font-size:1.2rem;line-height:1.25}
.msg{margin:0;min-height:2.8em;font-size:.95rem;color:color-mix(in srgb,var(--lce-text) 78%,transparent)}
.bar{height:8px;margin:10px 4px 0;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--lce-green) 18%,transparent)}
.bar span{
  display:block;height:100%;background:var(--lce-green);
  transform-origin:left;transform:scaleX(var(--lce-fill));transition:transform var(--lce-dur) var(--lce-ease);
}
.pct{margin:6px 0 0;min-height:1.4em;font-weight:600;font-variant-numeric:tabular-nums;color:var(--lce-green)}
.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

@keyframes lce-fade{from{opacity:0}to{opacity:1}}
@keyframes lce-pop{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes lce-glow{from{filter:drop-shadow(0 0 2px var(--lce-glow))}to{filter:drop-shadow(0 0 7px var(--lce-glow))}}
@keyframes lce-flow{to{stroke-dashoffset:-12}}
@keyframes lce-steam{0%{opacity:0;transform:translateY(4px)}30%{opacity:.55}100%{opacity:0;transform:translateY(-16px)}}
@keyframes lce-bean{0%{opacity:1;transform:translateY(0)}100%{opacity:.1;transform:translateY(18px)}}
@keyframes lce-bounce{0%,100%{transform:scale(1)}40%{transform:scale(1.05,.96)}70%{transform:scale(.99,1.02)}}

@media (max-height:520px){.machine{height:34vh}}
@media (forced-colors:active){.dialog{border:2px solid CanvasText}}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
  .warm .steam path{opacity:.35}
  .stream line{stroke-dasharray:none}
}
`;

function beans() {
  const rows = [[40, 7, 72], [32, 6, 78], [24, 5, 85]];
  let i = 0;
  return rows
    .map(([y, n, x0]) =>
      Array.from({ length: n }, (_, k) => {
        const x = x0 + k * 13;
        const angle = ((i++ * 37) % 70) - 35;
        return `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="3.3" transform="rotate(${angle} ${x} ${y})"/>`;
      }).join('')
    )
    .join('');
}

const GLASS_PATH = 'M84 222 H144 L139 290 Q138.6 294 134 294 H94 Q89.4 294 89 290 Z';

export function dialogHtml() {
  return `
<div class="backdrop" part="backdrop">
 <div class="dialog" part="dialog" role="dialog" aria-modal="true" aria-labelledby="lce-title" aria-describedby="lce-live" tabindex="-1" data-state="idle">
  <button type="button" class="icon sound" hidden aria-pressed="false">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9z"/>
    <g class="on"><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></g>
    <g class="off"><path d="M17 9l5 6M22 9l-5 6"/></g>
   </svg>
  </button>
  <button type="button" class="icon close" hidden>&times;</button>

  <svg class="machine" part="machine" viewBox="0 0 260 322" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id="lce-metal" x1="0" x2="1">
     <stop offset="0" stop-color="#e9ebee"/><stop offset=".5" stop-color="#b9bdc2"/><stop offset="1" stop-color="#8f949a"/>
    </linearGradient>
    <clipPath id="lce-glass"><path d="${GLASS_PATH}"/></clipPath>
   </defs>

   <!-- trémie à grains -->
   <rect x="60" y="3" width="108" height="7" rx="2" fill="#2a2d31"/>
   <rect x="64" y="10" width="100" height="36" rx="3" fill="rgba(200,215,220,.28)" stroke="#9aa4aa" stroke-width="1.5"/>
   <g fill="#4a2a14">${beans()}</g>
   <ellipse class="bean-fall b1" cx="98" cy="14" rx="4.5" ry="2.9" fill="#4a2a14"/>
   <ellipse class="bean-fall b2" cx="128" cy="14" rx="4.5" ry="2.9" fill="#4a2a14"/>

   <!-- corps -->
   <rect x="40" y="44" width="184" height="272" rx="14" fill="#111315"/>
   <path d="M188 44 H210 Q224 44 224 58 V302 Q224 316 210 316 H188 Z" fill="url(#lce-metal)"/>
   <rect x="40" y="58" width="5" height="244" fill="#aeb2b7" opacity=".7"/>

   <!-- écran -->
   <rect class="glow" x="54" y="62" width="120" height="88" rx="7" fill="#050807" stroke="var(--lce-glow)" stroke-width="2.2"/>
   <rect x="74" y="70" width="80" height="56" fill="var(--lce-green)"/>
   <text class="logo-script" x="114" y="97" text-anchor="middle" font-size="27" fill="#fff">Litha</text>
   <rect x="92" y="102" width="44" height="11" fill="none" stroke="#fff" stroke-width="1.1"/>
   <text class="logo-caps" x="114" y="110.6" text-anchor="middle" font-size="7.6" letter-spacing=".4" fill="#fff">ESPRESSO</text>
   <text class="logo-caps" x="114" y="121" text-anchor="middle" font-size="4.4" fill="#fff">MADE WITH RESPECT</text>
   <rect x="74" y="134" width="80" height="5" rx="2.5" fill="#1d2a24"/>
   <rect class="screen-bar" x="74" y="134" width="80" height="5" rx="2.5" fill="var(--lce-glow)"/>

   <!-- bec double + bouton latéral -->
   <rect x="90" y="160" width="48" height="22" rx="3" fill="#c9ccd0"/>
   <rect x="100" y="164" width="3" height="14" fill="#8f949a"/><rect x="125" y="164" width="3" height="14" fill="#8f949a"/>
   <rect x="101" y="182" width="4" height="10" rx="1" fill="#d8dbde"/><rect x="123" y="182" width="4" height="10" rx="1" fill="#d8dbde"/>
   <rect x="148" y="160" width="6" height="26" rx="2" fill="#aeb2b7"/>

   <!-- niche + bac -->
   <rect x="62" y="198" width="104" height="104" rx="4" fill="#050606"/>
   <rect x="70" y="296" width="88" height="6" rx="2" fill="#b9bcc0"/>

   <!-- filet de café -->
   <g class="stream"><line x1="103" y1="192" x2="103" y2="292"/><line x1="125" y1="192" x2="125" y2="292"/></g>

   <!-- vapeur -->
   <g class="steam"><path d="M96 214 q-5 -7 0 -14 t0 -14"/><path d="M114 214 q-5 -7 0 -14 t0 -14"/><path d="M132 214 q-5 -7 0 -14 t0 -14"/></g>

   <!-- verre -->
   <g class="cup">
    <path d="M143 234 q20 0 18 20 q-2 16 -17 16" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="4" stroke-linecap="round"/>
    <path d="${GLASS_PATH}" fill="rgba(255,255,255,.10)"/>
    <g clip-path="url(#lce-glass)">
     <g class="fill">
      <rect class="coffee-body" x="80" y="${GLASS_TOP}" width="68" height="${GLASS_HEIGHT + 2}"/>
      <rect class="coffee-crema" x="80" y="${GLASS_TOP}" width="68" height="4"/>
      <rect class="coffee-foam" x="80" y="${GLASS_TOP}" width="68" height="0"/>
     </g>
    </g>
    <path d="${GLASS_PATH}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M91 230 L94 280" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linecap="round"/>
   </g>
  </svg>

  <h2 id="lce-title" class="title"></h2>
  <p class="msg" aria-hidden="true"></p>
  <div class="bar" role="progressbar" aria-labelledby="lce-title" aria-valuemin="0" aria-valuemax="100"><span></span></div>
  <p class="pct" aria-hidden="true"></p>
  <p id="lce-live" class="sr" role="status"></p>
 </div>
</div>`;
}
