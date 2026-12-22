import { ART, ICON, LOGO, SOUJIROU } from './newGameArt'
import { HEDGEHOG_URL } from './pixelCast'

const svg = body =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' ${body}</svg>`
  ).replace(/'/g, '%27')}")`

// One gilded corner, mirrored to the other three by the background layers.
const corner = (flipX, flipY) =>
  svg(
    `viewBox='0 0 40 40'><g fill='none' stroke='#d9a441' stroke-width='1.6' transform='translate(${flipX ? 40 : 0} ${flipY ? 40 : 0}) scale(${flipX ? -1 : 1} ${flipY ? -1 : 1})'><path d='M2 38V14Q2 2 14 2h24M7 30V16q0-9 9-9h14'/><path d='M12 22q0-10 10-10q-1 7-6 6'/><circle cx='12.5' cy='12.5' r='2' fill='#d9a441'/></g>`
  )
const CORNERS = `${corner(0, 0)} left 7px top 7px, ${corner(1, 0)} right 7px top 7px, ${corner(0, 1)} left 7px bottom 7px, ${corner(1, 1)} right 7px bottom 7px`

// A scalloped canopy edge with a gold hem, repeated along the bar.
const SCALLOP = svg(
  `width='56' height='22' viewBox='0 0 56 22'><path fill='#4a1748' d='M0 0h56v5q-14 15-28 15T0 5z'/><path fill='none' stroke='#ffd876' stroke-width='2.4' d='M0 5q14 15 28 15T56 5'/><circle cx='0' cy='6' r='4' fill='#fff2c4'/><circle cx='56' cy='6' r='4' fill='#fff2c4'/>`
)
const DIVIDER = svg(
  `width='220' height='20' viewBox='0 0 220 20'><g fill='none' stroke='#d9a441' stroke-width='1.6'><path d='M4 10h76q10 0 14-6q4 12 16 6q12 6 16-6q4 6 14 6h76'/></g><path fill='#d9a441' d='M110 3l3 5 6 2-6 2-3 5-3-5-6-2 6-2z'/>`
)
const BULB =
  'radial-gradient(circle, #fff7d6 0 2.4px, #ffce5a 3px 3.6px, transparent 4.2px)'
const BULB_EDGES = `${BULB} 0 0 / 20px 9px repeat-x, ${BULB} 0 100% / 20px 9px repeat-x, ${BULB} 0 0 / 9px 20px repeat-y, ${BULB} 100% 0 / 9px 20px repeat-y`
const VELVET =
  'repeating-linear-gradient(90deg, #4d0d33 0, #86194f 18px, #c0336f 30px, #86194f 42px, #4d0d33 60px)'
const GOLD =
  'linear-gradient(135deg, #b9791f, #ffe9a8 28%, #d9a441 48%, #fff3c9 70%, #b9791f)'

/**
 * § stands for the themed page root, so that every rule outweighs the plain
 * blog without repeating the selector by hand.
 */
const RULES = `
body:has(§) {
  --ng-paper: #fffaf3;
  --ng-raise: #fff1ea;
  --ng-ink: #3a2850;
  --ng-muted: #6f5a86;
  --ng-line: #ecd6e4;
  --ng-accent: #a02a74;
  --ng-gilt: #8a5a0c;
  --ng-shadow: #5d2f7a3d;
  --ng-velvet: #5a1a58;
  --ng-sky: linear-gradient(#7f78d6 0%, #b58bdc 30%, #f0a3c4 58%, #ffd0a6 82%, #ffe7bd 100%);
  --ng-orb: radial-gradient(circle, #fffdf0 0 38%, #ffeeb4 60%, #ffd98a 100%);
  --ng-orb-glow: #fff0b8;
  --ng-cloud: #ffffffa8;
  --ng-far: #c493cf;
  --ng-castle: #8f63b6;
  --ng-roof: #6f4699;
  --ng-flag: #ff7fae;
  --ng-window: #ffedb0;
  --ng-near: #5f3b86;
  --ng-tent: #ff8fb4;
  --ng-tent-stripe: #fff3e2;
  --ng-lamp: #45286a;
  --ng-on-sky: #fffaf0;
  --ng-ticket-plain: #fffaf3;
  background: #8a72c8;
  color-scheme: light;
}
.dark body:has(§) {
  --ng-paper: #17123c;
  --ng-raise: #221a55;
  --ng-ink: #f0eaff;
  --ng-muted: #b8abdf;
  --ng-line: #3f3377;
  --ng-accent: #ffa9d6;
  --ng-gilt: #ffd876;
  --ng-shadow: #05031780;
  --ng-velvet: #2b0f3f;
  --ng-sky: linear-gradient(#070720 0%, #151146 36%, #3a1b66 66%, #7a2c6d 88%, #a8456b 100%);
  --ng-orb: radial-gradient(circle at 38% 36%, #fffbe6 0 30%, #ffeeb8 62%, #f6d487 100%);
  --ng-orb-glow: #ffe9a0;
  --ng-cloud: #ffffff14;
  --ng-far: #3a2678;
  --ng-castle: #241758;
  --ng-roof: #160d40;
  --ng-flag: #ff7fae;
  --ng-window: #ffd261;
  --ng-near: #0d0828;
  --ng-tent: #6d1c4b;
  --ng-tent-stripe: #c98a4a;
  --ng-lamp: #3b2a6b;
  --ng-ticket-plain: #3a2a80;
  background: #100d33;
  color-scheme: dark;
}
§ {
  --paper: var(--ng-paper);
  --ink: var(--ng-ink);
  --muted: var(--ng-muted);
  --line: var(--ng-line);
  --accent: var(--ng-accent);
  --wash: var(--ng-raise);
  --field: var(--ng-velvet);
  --bag: var(--ng-paper);
  --bag-print: var(--ng-accent);
  --bag-ink: var(--ng-ink);
  --stamp: var(--ng-gilt);
  /* 780px of text inside the page's 30px padding. */
  --reading-width: 840px;
  background: none;
}
@property --ng-angle { syntax: '<angle>'; inherits: false; initial-value: 135deg; }

/* The world behind the page */
.ng-scene {
  position: fixed; z-index: 0; top: 0; left: 0; width: 100%; height: 100lvh;
  overflow: hidden; pointer-events: none; background: var(--ng-sky); contain: strict;
}
.ng-scene > * { position: absolute; }
.ng-scene svg { display: block; }
.ng-scene-air { inset: 0; width: 100%; height: 100%; }
.ng-scene-moon {
  top: 9%; right: 10%; width: clamp(84px, 13vw, 168px); aspect-ratio: 1; border-radius: 50%;
  background: var(--ng-orb); box-shadow: 0 0 40px 10px var(--ng-orb-glow), 0 0 140px 50px color-mix(in srgb, var(--ng-orb-glow) 34%, transparent);
}
.ng-scene-rays {
  top: calc(9% + clamp(42px, 6.5vw, 84px)); right: calc(10% + clamp(42px, 6.5vw, 84px)); width: 170vmax; aspect-ratio: 1; margin: -85vmax -85vmax 0 0;
  background: repeating-conic-gradient(#ffffff1c 0 7deg, transparent 7deg 20deg);
  -webkit-mask: radial-gradient(circle, #000 0, transparent 56%); mask: radial-gradient(circle, #000 0, transparent 56%);
  animation: ng-spin 160s linear infinite;
}
.dark .ng-scene-rays { opacity: .42; }
.ng-scene-clouds { top: 6%; left: -10%; width: 120%; height: 34%; animation: ng-cloud-drift 60s ease-in-out infinite alternate; }
.ng-scene-far { left: 0; bottom: 6vh; width: 100%; height: 38vh; }
.ng-scene-castle { left: 0; bottom: 5vh; width: 100%; height: 50vh; }
.ng-scene-near { left: 0; bottom: 0; width: 100%; height: 22vh; box-shadow: 0 14vh 0 var(--ng-near); }
.ng-scene-far { box-shadow: 0 14vh 0 var(--ng-far); }
.ng-scene-wheel { bottom: 9vh; left: calc(50% + min(26vw, 340px)); width: min(34vh, 320px); }
.ng-scene-wheel svg { width: 100%; overflow: visible; animation: ng-spin 70s linear infinite; }
@media (max-width: 767px) {
  .ng-scene-castle { height: 42vh; }
  .ng-scene-near { height: 16vh; }
  .ng-scene-wheel { left: -44px; bottom: 7vh; width: 170px; }
  .ng-scene-moon { top: 12%; right: 8%; }
}
@supports (animation-timeline: scroll()) {
  .ng-scene-far, .ng-scene-castle, .ng-scene-near, .ng-scene-moon, .ng-scene-wheel {
    animation: ng-parallax linear both; animation-timeline: scroll(root); animation-range: 0 2200px;
  }
  .ng-scene-moon { --by: 26vh; }
  .ng-scene-far { --by: -2vh; }
  .ng-scene-wheel { --by: -4vh; }
  .ng-scene-castle { --by: -5vh; }
  .ng-scene-near { --by: -10vh; }
}
@keyframes ng-parallax { to { transform: translateY(var(--by)); } }
@keyframes ng-spin { to { transform: rotate(1turn); } }
@keyframes ng-cloud-drift { to { transform: translateX(6%); } }
/* A game needs the whole phone: the world behind it holds its breath. */
body:has(.medium-intro-stage.is-playing) .ng-scene *, body:has(.medium-intro-stage.is-playing) .ng-hero * { animation-play-state: paused !important; }

/* Gilt, bulbs and velvet, shared by every page */
.ng-bulbs { position: relative; }
.ng-bulbs::before, .ng-bulbs::after { content: ''; position: absolute; inset: 5px; pointer-events: none; background: ${BULB_EDGES}; animation: ng-chase 1.1s steps(1) infinite; }
.ng-bulbs::after { inset: 5px 5px 5px 15px; background-position: 0 0, 0 100%, -10px 10px, 100% 10px; animation-delay: -.55s; }
@keyframes ng-chase { 0% { opacity: 1; } 50% { opacity: .28; } }
§ :is(.medium-masthead, .medium-post, .medium-article-header, .medium-article-end, .medium-archive-chart, .medium-archive-group, .medium-taxonomy, .medium-not-found, .medium-search-panel, .medium-footer, .medium-route-loading, .medium-search-empty) {
  position: relative;
  border: 3px solid transparent;
  border-radius: 20px;
  background: linear-gradient(var(--ng-paper), var(--ng-paper)) padding-box, ${GOLD} border-box;
  box-shadow: 0 14px 34px var(--ng-shadow);
}
§ :is(.medium-masthead, .medium-article-header, .medium-archive-chart, .medium-archive-group, .medium-taxonomy, .medium-not-found, .medium-search-panel, .medium-route-loading)::before {
  content: ''; position: absolute; inset: 0; clip-path: none; border: 0; opacity: 1; pointer-events: none;
  background: ${CORNERS}; background-size: 34px 34px; background-repeat: no-repeat;
}

/* The canopy */
§ .medium-nav {
  background: radial-gradient(ellipse at 50% -40%, #a03a86, transparent 70%), linear-gradient(#3c1250, #4a1748);
}
§ .medium-nav::after {
  content: ''; position: absolute; left: 0; right: 0; top: calc(100% - 1px); height: 22px; pointer-events: none;
  background: ${SCALLOP} 50% 0 / 56px 22px repeat-x; filter: drop-shadow(0 5px 5px #1d063455);
}
§ .medium-nav .logo { color: #fff3cf; text-shadow: 0 0 18px #ffb7df80; }
§ .medium-nav .logo::before { content: ''; display: inline-block; width: 26px; height: 26px; margin-right: 10px; vertical-align: -5px; background: url("${HEDGEHOG_URL}") center / contain no-repeat; }
§ .medium-nav .logo:hover::before { animation: ng-hop 500ms ease; }
§ .medium-nav-item > :is(a, button) { border-radius: 22px; }
§ .medium-nav-item > :is(a, button):is(:hover, :focus-visible, [aria-expanded='true']) { background: #ffffff1f; color: #ffe9a8; }
§ .medium-nav-item.is-current > a { background: linear-gradient(#fff0bd, #ffcf6b); color: #4a1748; box-shadow: 0 0 20px #ffce5a66; }
§ .medium-nav :is(.medium-theme-toggle, .medium-menu-toggle) { border-radius: 50%; color: #ffe9a8; }
§ .medium-submenu { border: 2px solid #d9a441; border-radius: 14px; box-shadow: 0 16px 34px var(--ng-shadow); }
§ .medium-submenu a { border-radius: 9px; }
@keyframes ng-hop { 40% { transform: translateY(-9px) rotate(-10deg); } 75% { transform: scale(1.12, .84); } }

/* Curtain up: the home page */
§ .medium-home-intro { padding-top: 0; }
.ng-hero { position: relative; margin-inline: calc(50% - 50vw); overflow: clip; color: var(--ng-on-sky); }
.ng-stage {
  position: relative; display: grid; grid-template: 'sign art' auto 'bill art' 1fr / minmax(0, 1.12fr) minmax(0, 1fr);
  gap: 26px 40px; width: min(980px, 100% - 180px); margin-inline: auto; padding: 66px 0 0; min-height: min(660px, 100svh - 190px);
}
.ng-stage-drape {
  position: absolute; z-index: 3; top: 0; bottom: 150px; width: clamp(54px, 13vw, 210px); pointer-events: none;
  background: linear-gradient(#0000 60%, #1d063466), ${VELVET}; background-size: auto, 60px 100%;
  filter: drop-shadow(0 0 16px #1d063480);
}
.ng-stage-drape::after { content: ''; position: absolute; top: 62%; width: 130%; height: 18px; background: ${GOLD}; border-radius: 9px; box-shadow: 0 4px 8px #1d063466; }
.ng-stage-drape.is-left { left: 0; clip-path: polygon(0 0, 100% 0, 88% 24%, 60% 48%, 34% 62%, 34% 66%, 52% 84%, 62% 100%, 0 100%); animation: ng-drape-left 5s ease-in-out infinite alternate; transform-origin: 0 0; }
.ng-stage-drape.is-right { right: 0; clip-path: polygon(100% 0, 0 0, 12% 24%, 40% 48%, 66% 62%, 66% 66%, 48% 84%, 38% 100%, 100% 100%); animation: ng-drape-right 5.6s ease-in-out infinite alternate; transform-origin: 100% 0; }
.ng-stage-drape.is-right::after { right: 0; }
@keyframes ng-drape-left { to { transform: skewX(-1.6deg) scaleX(1.04); } }
@keyframes ng-drape-right { to { transform: skewX(1.6deg) scaleX(1.04); } }
.ng-stage-beam {
  position: absolute; z-index: 0; top: -40px; left: 50%; width: 340px; height: 900px; margin-left: -170px; pointer-events: none;
  background: linear-gradient(#fff6cf70, #fff6cf00 86%); clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); transform-origin: 50% 0;
}
.dark .ng-stage-beam { background: linear-gradient(#ffeaa866, #ffeaa800 86%); }
.ng-stage-beam.is-left { left: 30%; animation: ng-sweep-left 9s ease-in-out infinite alternate; }
.ng-stage-beam.is-right { left: 74%; animation: ng-sweep-right 7s ease-in-out infinite alternate; }
@keyframes ng-sweep-left { from { transform: rotate(14deg); } to { transform: rotate(-24deg); } }
@keyframes ng-sweep-right { from { transform: rotate(-10deg); } to { transform: rotate(16deg); } }
.ng-wordmark { display: block; width: 100%; aspect-ratio: 300 / 62; background: url('${LOGO}') center / contain no-repeat; }
.ng-hero-sign {
  grid-area: sign; align-self: start; padding: 30px 34px 24px; border: 4px solid #d9a441; border-radius: 22px; text-align: center;
  background: radial-gradient(ellipse at 50% 0, #a8428a, transparent 75%), linear-gradient(#5b1c5e, #35104c);
  box-shadow: 0 0 0 3px #4a1748, 0 0 0 6px #ffe39a, 0 20px 50px #2a0a4a73, 0 0 60px #ffb9dd59;
  animation: ng-drop-in 900ms cubic-bezier(.2, 1.4, .4, 1) both;
}
.ng-hero-sign::before, .ng-hero-sign::after { border-radius: 14px; }
.ng-hero-sign h2 { margin: 0; }
.ng-hero-sign .ng-wordmark { position: relative; overflow: hidden; max-width: 400px; margin: 0 auto; filter: drop-shadow(0 3px 8px #1d0634aa); }
.ng-hero-sign p { margin: 10px 0 0; color: #ffe9b8; font-size: 14px; letter-spacing: .22em; }
@keyframes ng-drop-in { from { opacity: 0; transform: translateY(-90px) rotate(-3deg); } }
.ng-playbill {
  grid-area: bill; align-self: start; position: relative; padding: 24px 28px; border: 2px solid #d9a441; border-radius: 18px;
  background: color-mix(in srgb, var(--ng-paper) 97%, transparent); color: var(--ng-ink); box-shadow: 0 14px 34px var(--ng-shadow);
  animation: ng-rise-in 700ms 180ms cubic-bezier(.16, 1, .3, 1) both;
}
.ng-playbill::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: ${CORNERS}; background-size: 30px 30px; background-repeat: no-repeat; }
.ng-playbill p { margin: 0; font-size: 15px; line-height: 1.9; }
.ng-playbill .ng-playbill-lead { margin-bottom: 10px; color: var(--ng-accent); font-size: clamp(21px, 2.6vw, 27px); font-weight: 700; line-height: 1.55; }
@keyframes ng-rise-in { from { opacity: 0; transform: translateY(36px); } }
.ng-save-data { display: flex; flex-wrap: wrap; gap: 8px 30px; margin: 16px 0 0; padding-top: 14px; border-top: 2px dotted #d9a441; }
.ng-save-data dt { color: var(--ng-gilt); font-size: 13px; }
.ng-save-data dd { margin: 0; font-size: 23px; font-weight: 700; line-height: 1.3; font-variant-numeric: tabular-nums; }
.ng-character-panel { grid-area: art; position: relative; align-self: end; animation: ng-rise-in 900ms 80ms cubic-bezier(.16, 1, .3, 1) both; }
.ng-character-halo {
  position: absolute; left: 50%; top: 46%; width: 118%; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%;
  background: repeating-conic-gradient(#ffe9a840 0 9deg, transparent 9deg 18deg);
  -webkit-mask: radial-gradient(circle, #000 20%, transparent 68%); mask: radial-gradient(circle, #000 20%, transparent 68%);
  animation: ng-spin 48s linear infinite;
}
.ng-hero-art { position: relative; display: block; aspect-ratio: 386 / 420; margin-bottom: -26px; background: url('${ART}') center bottom / contain no-repeat; filter: drop-shadow(0 0 1px #fff) drop-shadow(0 12px 18px #2a0a4a66); }
.ng-soujirou-face {
  position: absolute; left: -9%; bottom: 13%; width: 33%; aspect-ratio: 1; border: 4px solid #ffe39a; border-radius: 50%;
  background: #fff7e5 url('${SOUJIROU}') 74% 32% / 320% no-repeat; box-shadow: 0 0 0 4px #7a235f, 0 10px 24px #2a0a4a80;
  animation: ng-bob 4.4s ease-in-out infinite alternate;
}
@keyframes ng-bob { to { transform: translateY(-9px) rotate(5deg); } }
.ng-character-name { position: absolute; right: 0; bottom: 3%; margin: 0; padding: 7px 18px; border: 2px solid #ffe39a; border-radius: 20px; background: #5b1c5e; color: #fff3cf; font-size: 14px; letter-spacing: .06em; box-shadow: 0 6px 16px #2a0a4a66; }
.ng-stage-floor {
  position: relative; z-index: 2; height: 92px;
  background: linear-gradient(#ffffff2e, transparent 30%), repeating-linear-gradient(90deg, #7c3a5c 0 78px, #8b4767 78px 80px), #7c3a5c;
  border-top: 5px solid #d9a441; box-shadow: 0 -18px 40px #2a0a4a40;
}
.ng-stage-floor::after {
  content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 26px; pointer-events: none;
  background: radial-gradient(circle at 50% 100%, #fff8dc 0 6px, #ffce5a 7px 9px, #ffce5a33 10px 24px, transparent 25px) 50% 100% / 64px 26px repeat-x;
}
.ng-walker { position: absolute; z-index: 2; left: 0; top: -34px; width: 68px; height: 84px; padding: 0; border: 0; background: none; cursor: pointer; animation: ng-walk 34s linear infinite; }
.ng-walker-hop, .ng-walker i { display: block; }
.ng-walker i { width: 60px; height: 60px; margin: 12px auto 0; background: center / contain no-repeat; animation: ng-turn 34s steps(1) infinite, ng-waddle 420ms ease-in-out infinite alternate; filter: drop-shadow(0 4px 0 #2a0a4a66); }
@keyframes ng-walk { 0%, 100% { transform: translateX(4vw); } 48%, 52% { transform: translateX(calc(96vw - 68px)); } }
@keyframes ng-turn { 0% { scale: -1 1; } 50% { scale: 1 1; } }
@keyframes ng-waddle { from { rotate: -5deg; } to { rotate: 5deg; translate: 0 -3px; } }
.ng-walker.is-hopping, .ng-walker.is-hopping i { animation-play-state: paused; }
.ng-walker-line { position: absolute; left: 50%; bottom: 92px; translate: -50% 0; padding: 4px 12px; border-radius: 14px; background: #fffaf3; color: #5b1c5e; font-size: 14px; font-weight: 700; white-space: nowrap; opacity: 0; transition: opacity 140ms; }
.ng-walker.is-hopping .ng-walker-line { opacity: 1; }
.ng-stage-apron { position: relative; z-index: 2; padding: 24px 20px 22px; background: radial-gradient(ellipse at 50% 0, #8f2c72, transparent 72%), linear-gradient(#4a1748, #2b0c3e); border-bottom: 5px solid #d9a441; }
.ng-gallery { width: min(980px, 100%); margin-inline: auto; color: #fff3cf; text-align: center; }
.ng-gallery h3 { margin: 0 0 14px; font-size: 18px; font-weight: 700; letter-spacing: .1em; }
.ng-gallery h3 span { margin-left: 14px; color: #ffd876; font-variant-numeric: tabular-nums; }
.ng-gallery ul { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
.ng-gallery li { padding: 16px 4px 10px; border: 1px solid #ffffff2b; border-radius: 40px 40px 12px 12px; background: #1d06344d; font-size: 13px; }
.ng-gallery li i { display: block; height: 48px; margin: 0 auto 8px; background: center bottom / contain no-repeat; }
.ng-gallery li[data-lit='false'] { color: #d8b9da; }
.ng-gallery li[data-lit='false'] i { filter: brightness(0) opacity(.6); }
.ng-gallery li[data-lit='true'] { border-color: #ffd876; background: radial-gradient(circle at 50% 34%, #ffe39a8c, #ffe39a14 64%); box-shadow: 0 0 22px #ffce5a4d, inset 0 0 14px #ffce5a33; }
.ng-gallery li[data-lit='true'] i { animation: ng-bob 1.5s calc(var(--n) * -.2s) ease-in-out infinite alternate; }
.ng-gallery p { margin: 14px 0 0; color: #f0cfe6; font-size: 14px; }
.ng-hero-credit { margin: 12px 0 0; text-align: center; color: #e4b9d6; font-size: 13px; letter-spacing: .1em; }
.ng-hero-credit b { color: #ffd876; margin-inline: 5px; }
.ng-hero :is(a, button):focus-visible { outline: 3px solid #ffe39a; outline-offset: 5px; border-radius: 12px; }

/* The save file under the stage */
§ .medium-intro-stage { margin-inline: 0; overflow: visible; background: none; }
§ .medium-intro-content { width: 100%; }
§ .medium-masthead { max-width: none; margin: 34px 0 0; padding: 0 34px 32px; clip-path: none; }
§ .medium-bag-kind { position: relative; z-index: 1; width: fit-content; margin: 0 auto; padding: 8px 30px 10px; justify-content: center; border-radius: 0 0 18px 18px; background: linear-gradient(#6d2168, #4a1748); color: #ffe9b8; font-family: inherit; font-size: 15px; }
§ .medium-bag-title { margin: 18px 0; text-align: center; font-size: clamp(38px, 7.5vw, 68px); }
§ :is(.medium-bag-title, .medium-archive-year, .medium-not-found-code) {
  background: linear-gradient(100deg, var(--ng-accent) 10%, var(--ng-gilt) 42%, var(--ng-accent) 74%) 0 0 / 220% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent; animation: ng-shimmer 9s ease-in-out infinite alternate;
}
@keyframes ng-shimmer { to { background-position: 100% 0; } }
§ .medium-bag-form { flex: 1 1 520px; border-block: 2px dotted #d9a441; }
§ .medium-bag-form > div { border-top-color: var(--ng-line); }
§ .medium-bag-form dt { min-width: 5em; font-weight: 700; }
§ .medium-bag-form a { text-decoration-color: currentColor; }
§ .medium-bag-form a:hover { color: var(--ng-accent); }
§ .medium-portrait-frame { padding: 6px; border: 0; background: conic-gradient(from var(--ng-angle), #ffd876, #ff8fc0, #b49bff, #8fe3e6, #ffd876); box-shadow: 0 0 0 4px var(--ng-paper), 0 0 0 6px #d9a441, 0 0 34px #ffb35a80; animation: ng-turn-angle 6s linear infinite; }
@keyframes ng-turn-angle { to { --ng-angle: 495deg; } }
§ .medium-masthead.is-preparing .medium-portrait-frame { opacity: .7; }
§ .medium-avatar-monogram { color: #4a1748; }
§ .medium-game-return { padding: 4px 18px; border-radius: 22px; background: linear-gradient(#6d2168, #4a1748); color: #ffe9b8; }
§ .medium-inline-game > :last-child { margin-top: 12px; }

/* Topics are tickets */
§ .medium-topics { gap: 12px; padding: 28px 0 10px; justify-content: center; }
§ .medium-topics a { --ng-ticket: var(--ng-ticket-plain); }
§ .medium-topics a, § :is(.medium-tag-link, .medium-category-link) {
  min-height: 44px; padding: 8px 22px; border: 0; border-radius: 0; color: var(--ng-ink); font-weight: 500; line-height: 1.6;
  background: radial-gradient(circle at 0 50%, transparent 7px, var(--ng-ticket, var(--ng-paper)) 7.6px) 0 0 / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 7px, var(--ng-ticket, var(--ng-paper)) 7.6px) 100% 0 / 51% 100% no-repeat;
  box-shadow: none; filter: drop-shadow(0 4px 6px var(--ng-shadow)); transition: transform 180ms, color 150ms;
}
§ :is(.medium-tag-link, .medium-category-link) { --ng-ticket: var(--ng-raise); filter: none; }
§ .medium-topics a[aria-current], § :is(.medium-topics a, .medium-tag-link, .medium-category-link):is(:hover, :focus-visible, .is-selected) { --ng-ticket: #6d2168; color: #ffe9b8; }
.dark § .medium-topics a[aria-current], .dark § :is(.medium-topics a, .medium-tag-link, .medium-category-link):is(:hover, :focus-visible, .is-selected) { --ng-ticket: #ffd876; color: #3a1248; }
§ :is(.medium-topics a, .medium-tag-link, .medium-category-link) sup { color: inherit; opacity: .8; }
@media (hover: hover) { § :is(.medium-topics a, .medium-tag-link, .medium-category-link):hover { transform: translateY(-3px) rotate(-1.5deg); } }

/* Headings that stand on the sky */
§ .medium-list-heading { width: fit-content; max-width: 100%; margin: 54px auto 26px; padding: 14px 38px 16px; border-radius: 16px; text-align: center; background: linear-gradient(#6d2168, #4a1748); border: 2px solid #ffe39a; box-shadow: 0 0 0 4px #4a1748, 0 14px 30px var(--ng-shadow); }
§ .medium-list-heading, § .medium-list-heading :is(p, h1, h1 span) { color: #fff3cf; }
§ .medium-list-heading h1 { font-size: clamp(26px, 4.4vw, 36px); }
§ .medium-list-heading h1 span { color: #ffd876; }

/* Posts are gilded cards */
§ :is(.medium-post, .medium-post:first-child) {
  --ng-angle: 135deg;
  margin-bottom: 26px; padding: 30px 28px 26px; border: 3px solid transparent; border-radius: 20px; cursor: pointer;
  background: linear-gradient(var(--ng-paper), var(--ng-paper)) padding-box, conic-gradient(from var(--ng-angle), #d9a441, #fff3c9, #e58fb8, #b79bf0, #fff3c9, #d9a441) border-box;
  transition: transform 260ms cubic-bezier(.2, .8, .2, 1), box-shadow 260ms, --ng-angle 900ms;
}
§ .medium-post::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: ${CORNERS}; background-size: 30px 30px; background-repeat: no-repeat; }
§ .medium-post::after {
  content: ''; position: absolute; z-index: 2; inset: 0; border-radius: 16px; pointer-events: none; opacity: 0; transition: opacity 260ms; mix-blend-mode: soft-light;
  background: radial-gradient(circle at var(--px, 50%) var(--py, 0%), #fff, #ffd8f0 22%, transparent 56%), linear-gradient(115deg, transparent 30%, #9fe8ff 44%, #ffd876 52%, #ff9ecb 60%, transparent 74%);
}
§ .medium-post-title-link::after { content: ''; position: absolute; inset: 0; z-index: 1; }
§ .medium-post-meta a, § .medium-post-meta .medium-writing-label { position: relative; z-index: 3; }
§ .medium-post:has(.medium-post-title-link:focus-visible) { outline: 3px solid #ffe39a; outline-offset: 5px; }
§ .medium-post h2 { color: var(--ng-ink); }
§ .medium-post-date { align-self: start; padding: 10px 4px; border-radius: 12px; text-align: center; background: linear-gradient(#6d2168, #4a1748); color: #ffe39a; box-shadow: inset 0 0 0 2px #d9a441; }
§ .medium-post-date b { font-size: 24px; }
§ .medium-post-date span { color: #f3cfe4; }
§ .medium-post-cover { position: relative; border: 3px solid #d9a441; border-radius: 12px; }
@media (hover: hover) and (pointer: fine) {
  § .medium-post:hover { --ng-angle: 495deg; transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(-6px); box-shadow: 0 26px 50px var(--ng-shadow), 0 0 40px #ffce5a59; }
  § .medium-post:hover::after { opacity: .85; }
}
§ .medium-post:active { transform: scale(.985); }
@supports (animation-timeline: view()) {
  § :is(.medium-post, .medium-archive-group) { animation: ng-deal linear both; animation-timeline: view(); animation-range: entry 0% entry 70%; }
  § .medium-post:nth-child(even) { --deal: 5deg; }
}
@keyframes ng-deal { from { opacity: .2; translate: 0 70px; rotate: var(--deal, -5deg); scale: .92; } }
§ .medium-pagination { padding: 8px 14px; border: 2px solid #d9a441; border-radius: 18px; background: var(--ng-paper); }
§ .medium-pagination :is(.medium-pagination-number, .medium-pagination-direction) { border-radius: 12px; }

/* An article is a chapter: a gilded title page, then calm paper */
§ .medium-article-header { margin: 52px auto 24px; padding: 26px 40px 28px; text-align: center; }
§ .medium-article-header h1 { margin: 12px 0 0; color: var(--ng-ink); }
§ .medium-article-header h1::after { content: ''; display: block; height: 20px; margin: 16px auto; background: ${DIVIDER} center / contain no-repeat; }
§ .medium-article-rx { justify-content: center; border-block: 2px dotted #d9a441; }
§ #notion-article { padding: 30px; border-radius: 18px; background: var(--ng-paper); box-shadow: 0 0 0 1px var(--ng-line), 0 14px 34px var(--ng-shadow); }
§ #article-wrapper .notion { color: var(--ng-ink); }
§ #article-wrapper .notion-h { color: var(--ng-accent); }
§ #article-wrapper .notion-inline-code { background: var(--ng-raise); color: var(--ng-accent); }
§ #article-wrapper .notion-h1 { padding-bottom: 8px; border-bottom: 2px dotted #d9a441; }
§ #article-wrapper .notion-h1 .notion-h-title::before { content: '✦'; margin-right: .4em; color: #d9a441; }
§ #article-wrapper .notion-hr { height: 20px; margin: 30px 0; border: 0; opacity: 1; background: ${DIVIDER} center / contain no-repeat; }
§ #article-wrapper .notion-quote { padding: 12px 20px; border-left: 4px solid #d9a441 !important; border-radius: 0 12px 12px 0; background: var(--ng-raise) !important; }
§ #article-wrapper .notion-callout { border-radius: 14px; background: var(--ng-raise) !important; box-shadow: inset 0 0 0 1px var(--ng-line); }
§ .medium-ai-summary { border: 2px solid #d9a441; border-radius: 16px; background: var(--ng-raise); }
§ .medium-article-end { margin-top: 28px; padding: 28px 30px; }
§ .medium-article-tags { gap: 10px; margin-bottom: 22px; }
§ .medium-article-around { gap: 14px; border: 0; }
§ .medium-article-around > div, § .medium-article-around .medium-next-article { padding: 16px 20px; border: 2px solid #d9a441; border-radius: 16px; background: var(--ng-raise); }
@media (hover: hover) { § .medium-article-around a:hover strong { text-decoration: underline; } }
§ .medium-catalog { padding: 20px 18px; border: 2px solid #d9a441; border-radius: 16px; background: var(--ng-paper); box-shadow: 0 14px 34px var(--ng-shadow); }
§ .medium-catalog a[aria-current] { box-shadow: inset 3px 0 #d9a441; }
§ .medium-toc-panel .medium-catalog { padding: 0; border: 0; box-shadow: none; }
§ .medium-toc-panel { border: 2px solid #d9a441; border-radius: 16px; }
§ .medium-toc-toggle { border-radius: 24px; background: linear-gradient(#6d2168, #4a1748); color: #ffe9b8; box-shadow: 0 0 0 2px #ffe39a, 0 6px 18px #2a0a4a66; }
§ .medium-to-top { border-radius: 50%; background: linear-gradient(#6d2168, #4a1748); color: #ffe9b8; box-shadow: 0 0 0 2px #ffe39a, 0 6px 18px #2a0a4a66; }
§ [class*='dark:text-gray-'] { color: var(--ng-ink); }
§ [class*='dark:bg-'] { background-color: var(--ng-paper); }

/* The hedgehog runs along the top edge as far as you have read */
.ng-progress { display: none; }
@supports (animation-timeline: scroll()) {
  body:has(§.medium-reading) .ng-progress {
    display: block; position: fixed; z-index: 60; top: 0; left: 0; right: 0; height: 5px; pointer-events: none; background: #2b0c3e80;
  }
  .ng-progress::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #ff8fc0, #ffd876); transform-origin: 0 0; animation: ng-read linear both; animation-timeline: scroll(root); }
  .ng-progress i { position: absolute; top: 1px; left: 0; width: 24px; height: 24px; background: center / contain no-repeat; scale: -1 1; animation: ng-read-run linear both; animation-timeline: scroll(root); }
}
@keyframes ng-read { from { transform: scaleX(0); } }
@keyframes ng-read-run { from { translate: 0; } to { translate: calc(100vw - 24px); } }

/* Comments */
§ #comment { border-radius: 16px; }
§ #comment :is(.el-textarea__inner, .el-input__inner) { border-color: var(--ng-line); background: var(--ng-raise); color: var(--ng-ink); }
§ #comment .el-textarea__inner { border-radius: 14px; }
§ #comment .el-input-group__prepend { border-color: var(--ng-line); background: var(--ng-line); color: var(--ng-ink); }
§ #comment .el-button { border-radius: 10px; }
§ #comment .tk-comment { margin-top: 12px; padding: 16px; border-radius: 14px; background: var(--ng-raise); }

/* The archive is a castle: a tower for every year */
§ .medium-archive-chart { height: 300px; margin: 0 0 30px; padding: 26px 30px 46px; gap: clamp(6px, 1.4vw, 18px); border-radius: 20px;
  background: linear-gradient(#0000 62%, #ffce5a33), linear-gradient(var(--ng-paper), var(--ng-paper)) padding-box, ${GOLD} border-box; background-clip: padding-box, padding-box, border-box; }
§ .medium-archive-chart > * { padding-top: 58px; }
/* The number floats over the roof, so the tower keeps its true height. */
§ .medium-archive-chart b { z-index: 1; height: 0; font-weight: 700; transform: translateY(-54px); }
§ .medium-archive-chart i { position: relative; min-height: 26px;
  background: linear-gradient(90deg, #ffffff26, transparent 40%, #00000026), radial-gradient(ellipse 5px 7px at 50% 50%, #ffe59b 96%, transparent) 50% 8px / 22px 26px, linear-gradient(#9a4f9c, #5b2a78); }
§ .medium-archive-chart i::before { content: ''; position: absolute; left: -4px; right: -4px; bottom: 100%; height: 26px; background: linear-gradient(#ff8fc0, #b13a7c); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
§ .medium-archive-gap i { min-height: 0; background: none; }
§ .medium-archive-gap i::before { content: none; }
§ .medium-archive-chart a { transition: transform 200ms; }
§ .medium-archive-chart a:is(:hover, :focus-visible) { transform: translateY(-6px); }
§ .medium-archive-chart a:is(:hover, :focus-visible) i { background: radial-gradient(ellipse 5px 7px at 50% 50%, #fff7d6 96%, transparent) 50% 8px / 22px 26px, linear-gradient(#ffb95a, #b13a7c); }
§ .medium-archive-group { margin-bottom: 26px; padding: 26px 32px; }
§ .medium-archive-year { width: fit-content; height: fit-content; }
§ .medium-archive-row { padding-inline: 10px; border-bottom: 1px dotted var(--ng-line); }
§ .medium-archive-row:last-child { border-bottom: 0; }
§ .medium-archive-date { color: var(--ng-gilt); }
@media (hover: hover) { § .medium-archive-row:hover { border-radius: 10px; background: var(--ng-raise); } }

/* Search, tags, categories, 404, loading */
§ .medium-search-page { padding-top: 0; }
§ .medium-search-panel { margin-top: 52px; padding: 34px 32px; color: var(--ng-ink); }
§ .medium-search-panel h1, § .medium-taxonomy h1 { text-align: center; }
§ .medium-search-field, § .medium-search-field:focus-within { border-color: #d9a441; border-radius: 30px; background: var(--ng-raise); }
§ .medium-search-field:focus-within { box-shadow: 0 0 0 4px #ffce5a40, 0 0 30px #ffce5a40; }
§ .medium-search-field input { color: var(--ng-ink); }
§ .medium-search-field input::placeholder { color: var(--ng-muted); }
§ .medium-search-submit, § .medium-button { border-radius: 24px; background: linear-gradient(#8a2c7a, #5a1a58); color: #fff0c4; box-shadow: 0 4px 14px #2a0a4a40; }
§ .medium-button.is-secondary { background: none; color: var(--ng-accent); }
§ :is(.medium-search-count, .medium-search-feedback) { width: fit-content; max-width: 100%; padding: 8px 18px; border: 2px solid #d9a441; border-radius: 22px; background: var(--ng-paper); color: var(--ng-ink); }
§ .medium-search-highlight { background: #ffe39a; color: #4a1748; }
§ .medium-search-empty { color: var(--ng-ink); }
§ .medium-taxonomy { margin-top: 52px; padding: 34px 32px; }
§ .medium-search-panel .medium-taxonomy { margin: 0; padding: 26px 0 0; border: 0; background: none; box-shadow: none; }
§ .medium-search-panel .medium-taxonomy::before { content: none; }
§ .medium-tag-cloud { justify-content: center; align-items: center; gap: 12px; padding: 18px 0 4px; }
§ .medium-tag-rest summary { width: fit-content; margin-inline: auto; }
§ .medium-not-found { margin: 60px auto; padding: 40px 34px 44px; text-align: center; }
§ .medium-not-found::after { content: ''; display: block; width: 72px; height: 72px; margin: 26px auto 0; background: url("${HEDGEHOG_URL}") center / contain no-repeat; animation: ng-bob 1.6s ease-in-out infinite alternate; }
§ .medium-not-found-actions { justify-content: center; }
§ .medium-route-loading { margin-top: 52px; padding: 36px 34px; }
§ .medium-route-loading::after { content: ''; position: absolute; right: 30px; top: 26px; width: 44px; height: 44px; background: url("${HEDGEHOG_URL}") center / contain no-repeat; animation: ng-hop 620ms ease-in-out infinite; }
§ .medium-route-skeleton span { background: linear-gradient(90deg, var(--ng-raise) 30%, #ffce5a4d 50%, var(--ng-raise) 70%) 0 0 / 300% 100%; animation: ng-shimmer 1.4s linear infinite reverse; }
§ .medium-route-progress { height: 4px; }
§ .medium-route-progress::after { background: linear-gradient(90deg, #ff8fc0, #ffd876); }

/* The last bow */
§ .medium-footer { margin-block: 40px 110px; padding: 30px 32px 28px; }
§ .medium-footer::before { content: '谢谢观看'; position: absolute; left: 50%; top: 0; translate: -50% -50%; padding: 4px 26px; border: 2px solid #ffe39a; border-radius: 20px; background: linear-gradient(#6d2168, #4a1748); color: #ffe9b8; font-size: 14px; letter-spacing: .2em; white-space: nowrap; }
§.medium-reading .medium-footer { width: calc(100% - 40px); max-width: var(--reading-width); margin-inline: auto; }
§.medium-full-width :is(.medium-article-header, .medium-article-end) { max-width: 100%; }
§.medium-full-width .medium-footer { max-width: 1440px; }

/* The switch, the menu and the card at the side */
body:has(§) .ng-context-menu { border: 2px solid #d9a441; border-radius: 14px; background: var(--ng-paper); color: var(--ng-ink); box-shadow: 0 16px 40px var(--ng-shadow); }
body:has(§) .ng-context-menu :is(button, a) { background: none; color: var(--ng-ink); }
body:has(§) .ng-context-menu :is(button, a):is(:hover, :focus-visible) { background: var(--ng-raise); outline-color: #d9a441; }
body:has(§) .ng-context-menu :is(.ng-context-heading, .ng-context-symbol, .ng-context-notice) { color: var(--ng-accent); }
body:has(§) .ng-context-menu :is(p, small) { color: var(--ng-muted); }
body:has(§) .ng-context-menu :is(hr, .ng-context-navigation, .ng-context-links) { border-color: var(--ng-line); }
§ .ng-touch-switch[aria-pressed='true'] { border: 0; background: linear-gradient(#6d2168, #4a1748); color: #ffe9b8; box-shadow: 0 0 0 2px #ffe39a, 0 6px 18px #2a0a4a66; }
§ .ng-touch-switch[aria-pressed='true'] span { color: #ffd876; }
.ng-character-card { display: none; position: fixed; z-index: 20; top: 210px; left: max(16px, calc(50% - 710px)); width: 160px; padding: 20px 14px 16px; border: 2px solid #ffe39a; border-radius: 80px 80px 18px 18px; background: linear-gradient(#6d2168ee, #35104cee); color: #fff3cf; text-align: center; box-shadow: 0 0 0 4px #4a1748, 0 16px 40px #2a0a4a80; }
.ng-card-art { display: block; width: 116px; height: 116px; margin: 0 auto 10px; background: url('${ICON}') center / contain no-repeat; transition: transform 220ms; }
.ng-card-art:hover { transform: scale(1.06) rotate(-3deg); }
.ng-character-card :is(strong, small, span) { display: block; }
.ng-character-card strong { font-size: 19px; }
.ng-character-card :is(small, span) { font-size: 13px; color: #f3cfe4; }
.ng-character-link:hover { text-decoration: underline; }
.ng-character-card .ng-official-site-link { display: block; margin: 12px 0 10px; padding: 8px 4px; border-radius: 10px; background: linear-gradient(#fff0bd, #ffcf6b); color: #4a1748; font-size: 12px; font-weight: 700; line-height: 1.5; }
.ng-character-card a:focus-visible { outline: 2px solid #ffe39a; outline-offset: 4px; }
@media (min-width: 1480px) { .ng-character-card { display: block; } }
body:has(§.medium-full-width) .ng-character-card { display: none; }
@media (min-width: 1480px) { body:has(.ng-hero) .ng-character-card { display: none; } }

@media (min-width: 1200px) {
  §.medium-reading:not(.medium-full-width):has(.medium-desktop-toc) :is(#container-inner, .medium-footer) { max-width: 780px; margin-left: calc(50% - 510px); }
}
@media (max-width: 767px) {
  .ng-stage { display: block; width: calc(100% - 32px); min-height: 0; padding-top: 42px; }
  .ng-stage-drape { width: 62px; bottom: auto; height: 560px; border-bottom: 12px solid #d9a441; }
  .ng-hero-sign { width: min(330px, 100% - 20px); margin: 0 auto; padding: 24px 24px 18px; }
  .ng-hero-sign p { font-size: 12px; letter-spacing: .1em; }
  .ng-character-panel { width: min(320px, 82%); margin: 14px auto 0; }
  .ng-hero-art { margin-bottom: 0; }
  .ng-soujirou-face { left: -9%; bottom: 20%; width: 31%; }
  .ng-character-name { bottom: 13%; right: -4%; font-size: 13px; }
  .ng-playbill { position: relative; z-index: 2; align-self: stretch; margin: -34px 0 58px; padding: 22px 24px; text-align: center; }
  .ng-save-data { justify-content: center; }
  .ng-stage { display: flex; flex-direction: column; }
  .ng-playbill { order: 3; }
  .ng-stage-beam { height: 640px; width: 230px; }
  .ng-stage-floor { height: 74px; }
  .ng-gallery ul { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  § :is(.medium-post, .medium-masthead, .medium-article-header, .medium-archive-chart, .medium-archive-group, .medium-taxonomy, .medium-not-found, .medium-search-panel, .medium-route-loading)::before { background-size: 20px 20px; }
  § .medium-nav-inner { min-height: 66px; }
  § #medium-navigation { top: 66px; background: #3c1250; }
  § .medium-nav-item > :is(a, button) { border-radius: 14px; }
  § .medium-masthead { margin-top: 24px; padding: 0 22px 26px; }
  § .medium-bag-kind { padding-inline: 22px; font-size: 14px; }
  § .medium-bag-form { flex-basis: 100%; }
  § .medium-portrait { margin-inline: auto; }
  § .medium-topics { gap: 10px; }
  § .medium-topics a { padding-inline: 18px; }
  § :is(.medium-post, .medium-post:first-child) { padding: 24px 20px 22px; }
  § .medium-post-date { justify-content: center; width: fit-content; margin-bottom: 12px; padding: 3px 16px; border-radius: 16px; }
  § .medium-post-date b { font-size: 18px; }
  § .medium-article-header { margin-top: 42px; padding: 20px 20px 22px; }
  § #notion-article { padding: 22px 16px; }
  § .medium-article-end { padding: 22px 16px; }
  § .medium-article-around { grid-template-columns: minmax(0, 1fr); }
  § .medium-article-around .medium-next-article { grid-column: 1; }
  § .medium-archive-chart { height: 260px; padding: 20px 16px 42px; }
  § .medium-archive-chart i { background-size: auto, 100% 24px, auto; }
  § .medium-archive-group { padding: 24px 18px; }
  § .medium-archive-row { padding-inline: 2px; }
  § :is(.medium-search-panel, .medium-taxonomy) { margin-top: 42px; padding: 28px 18px; }
  § .medium-footer { padding: 28px 20px 22px; }
}

/* The show after a win */
.ng-unlock-opening { position: fixed; z-index: 200; inset: 0; overflow: hidden; color: #fff3cf; text-align: center; opacity: 0; visibility: hidden; touch-action: none; contain: strict; }
.ng-unlock-opening[data-stage='cover'] { animation: ng-show-hold 720ms both; }
.ng-unlock-opening[data-stage='reveal'] { animation: ng-show-hold 4200ms both; }
.ng-unlock-opening[data-stage='reveal'][data-show='short'] { animation-duration: 1900ms; }
.ng-unlock-opening[data-stage='reveal'][data-show='skipped'] { animation: ng-show-exit 700ms both; }
@keyframes ng-show-hold { 0%, 99% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; } }
@keyframes ng-show-exit { 0%, 99% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; } }
.ng-show-curtain { position: absolute; top: 0; bottom: 0; width: 50%; background: linear-gradient(#0000 55%, #1d0634b3), radial-gradient(ellipse at 50% 40%, #ff9ecb40, transparent 60%), ${VELVET}; border-bottom: 14px solid #d9a441; }
.ng-show-curtain.is-left { left: 0; transform-origin: 0 0; box-shadow: 8px 0 40px #1d0634; }
.ng-show-curtain.is-right { right: 0; transform-origin: 100% 0; box-shadow: -8px 0 40px #1d0634; }
[data-stage='cover'] .ng-show-curtain { animation: ng-curtain-close 660ms cubic-bezier(.3, .9, .3, 1) both; }
[data-stage='reveal'] .ng-show-curtain { animation: ng-curtain-open 1150ms 3000ms cubic-bezier(.6, 0, .25, 1) both; }
[data-show='short'][data-stage='reveal'] .ng-show-curtain { animation-delay: 850ms; animation-duration: 1000ms; }
[data-show='skipped'][data-stage='reveal'] .ng-show-curtain { animation: ng-curtain-open 640ms cubic-bezier(.5, 0, .25, 1) both; }
@keyframes ng-curtain-close { from { transform: scaleX(0) skewX(0); } }
@keyframes ng-curtain-open { to { transform: scaleX(0); } }
.ng-show-valance { position: absolute; z-index: 1; top: 0; left: 0; right: 0; height: 76px; background: ${SCALLOP} 50% 100% / 56px 22px repeat-x, linear-gradient(#3c1250, #4a1748) 0 0 / 100% calc(100% - 20px) no-repeat; }
[data-stage='cover'] .ng-show-valance { animation: ng-valance-in 500ms 120ms ease-out both; }
[data-stage='reveal'] .ng-show-valance { animation: ng-valance-out 500ms 3500ms ease-in both; }
[data-show='short'][data-stage='reveal'] .ng-show-valance { animation-delay: 1300ms; }
[data-show='skipped'][data-stage='reveal'] .ng-show-valance { animation-delay: 100ms; }
@keyframes ng-valance-in { from { transform: translateY(-100%); } }
@keyframes ng-valance-out { to { transform: translateY(-100%); } }
.ng-show-beam { position: absolute; z-index: 1; top: -6vh; left: 50%; width: 60vmin; height: 120vh; margin-left: -30vmin; opacity: 0; background: linear-gradient(#fff6cfb0, #fff6cf00 92%); clip-path: polygon(47% 0, 53% 0, 100% 100%, 0 100%); transform-origin: 50% 0; }
[data-stage='reveal'] .ng-show-beam { animation: ng-beam-find 3100ms ease-in-out both; }
[data-stage='reveal'] .ng-show-beam.is-left { --from: 46deg; --to: 12deg; }
[data-stage='reveal'] .ng-show-beam.is-right { --from: -46deg; --to: -12deg; }
[data-show='short'][data-stage='reveal'] .ng-show-beam { animation-duration: 1000ms; }
@keyframes ng-beam-find { 0% { opacity: 0; transform: rotate(var(--from)); } 12% { opacity: .9; } 34% { transform: rotate(calc(var(--to) * -1)); } 52%, 88% { opacity: .75; transform: rotate(var(--to)); } 100% { opacity: 0; transform: rotate(var(--to)); } }
.ng-show-title { position: absolute; z-index: 3; left: 50%; top: 45%; width: min(560px, 86vw); translate: -50% -50%; }
[data-stage='cover'] .ng-show-title { opacity: 0; }
[data-stage='reveal'] .ng-show-title { animation: ng-title-in 760ms 300ms cubic-bezier(.2, 1.5, .4, 1) both, ng-title-out 520ms 2950ms ease-in forwards; }
[data-show='short'][data-stage='reveal'] .ng-show-title { animation: ng-title-in 420ms cubic-bezier(.2, 1.4, .4, 1) both, ng-title-out 420ms 900ms ease-in forwards; }
[data-show='skipped'][data-stage='reveal'] .ng-show-title { animation: ng-title-out 320ms ease-in both; }
@keyframes ng-title-in { from { opacity: 0; transform: scale(.3) rotate(-9deg); } }
@keyframes ng-title-out { to { opacity: 0; transform: scale(1.5); } }
.ng-show-title > span { display: block; margin-bottom: 16px; color: #ffe39a; font-size: 15px; font-weight: 700; letter-spacing: .16em; text-shadow: 0 2px 8px #1d0634; }
.ng-show-title .ng-bulbs { padding: 34px 32px; border: 4px solid #d9a441; border-radius: 24px; background: radial-gradient(ellipse at 50% 0, #a8428a, transparent 75%), linear-gradient(#5b1c5e, #35104c); box-shadow: 0 0 0 4px #4a1748, 0 0 0 7px #ffe39a, 0 0 90px #ffce5a99; }
.ng-show-title p { margin: 22px 0 0; font-size: 15px; text-shadow: 0 2px 8px #1d0634, 0 0 2px #1d0634; }
.ng-unlock-touch-hint { display: none; }
@media (max-width: 768px), (hover: none), (pointer: coarse) { .ng-unlock-desktop-hint { display: none; } .ng-unlock-touch-hint { display: block; } }
.ng-show-parade { position: absolute; z-index: 2; bottom: 7vh; left: 0; width: 100%; height: 72px; }
.ng-show-parade i { position: absolute; bottom: 0; left: 0; width: clamp(38px, 9vw, 66px); height: clamp(38px, 9vw, 66px); background: center bottom / contain no-repeat; animation: ng-parade 2500ms calc(500ms + (8 - var(--n)) * 90ms) linear both; }
.ng-show-parade .is-lead { scale: -1 1; }
@keyframes ng-parade { 0% { translate: -12vw 0; } 10%, 30%, 50%, 70%, 90% { transform: translateY(-20px) rotate(7deg); } 0%, 20%, 40%, 60%, 80% { transform: none; } 100% { translate: 104vw 0; transform: none; } }
[data-show='skipped'] :is(.ng-show-parade, .ng-show-confetti, .ng-show-beam) { opacity: 0; transition: opacity 200ms; }
.ng-show-confetti { position: absolute; z-index: 2; inset: 0; }
.ng-show-confetti i { position: absolute; top: -4vh; left: var(--x); width: 9px; height: 15px; border-radius: 2px; animation: ng-confetti 2700ms calc(700ms + var(--wait)) cubic-bezier(.3, .3, .7, 1) both; }
@keyframes ng-confetti { 0% { opacity: 0; transform: none; } 6% { opacity: 1; } 100% { opacity: 1; transform: translate3d(var(--drift), 112vh, 0) rotate3d(1, .6, .4, var(--turn)); } }

@media (prefers-reduced-motion: reduce) {
  § *, § *::before, § *::after, .ng-scene *, .ng-hero *, .ng-unlock-opening *, .ng-unlock-opening *::before, .ng-unlock-opening *::after, .ng-card-art { animation: none !important; transition: none !important; }
  .ng-unlock-opening .ng-show-title { opacity: 1 !important; }
  .ng-show-parade, .ng-show-confetti, .ng-show-beam { display: none; }
  .ng-unlock-opening[data-stage='cover'] { animation: ng-show-hold 1ms both; }
  .ng-unlock-opening[data-stage='reveal'], .ng-unlock-opening[data-stage='reveal'][data-show='short'] { animation: ng-show-hold 1200ms both; }
  .ng-unlock-opening[data-stage='reveal'][data-show='skipped'] { animation: ng-show-exit 1ms both; }
  .ng-progress { display: none !important; }
  .ng-walker { left: 12%; }
}
@media print {
  .ng-scene, .ng-hero, .ng-progress, .ng-character-card, .ng-unlock-opening { display: none !important; }
}
`

export const NEW_GAME_CSS = RULES.replaceAll(
  '§',
  '#theme-medium.medium-newgame'
)
