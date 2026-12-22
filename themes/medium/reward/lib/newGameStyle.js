import { LOGO } from './newGameArt'
import { BASE_RULES } from './newGameBase'
import { BOSS_CAST, HEDGEHOG_URL, spriteUrl } from './pixelCast'

const svg = body =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' ${body}</svg>`
  ).replace(/'/g, '%27')}")`

const PASTELS = ['#f3acd3', '#fff1ac', '#a8ebdf', '#c3aff4']
const SPECTRUM = `linear-gradient(90deg, ${PASTELS.join(', ')}, #f3acd3)`
// Party flags under the navigation, in the same four pastels.
const BUNTING = svg(
  `width='224' height='34' viewBox='0 0 224 34'><path d='M0 3q56 9 112 0t112 0' fill='none' stroke='#fff' stroke-width='3'/>${PASTELS.map((color, i) => `<path d='M${i * 56 + 11} ${i % 2 ? 4 : 6}h34l-17 24z' fill='${color}' stroke='#fff' stroke-width='3' stroke-linejoin='round'/>`).join('')}`
)
const PARADE = [
  HEDGEHOG_URL,
  ...BOSS_CAST.map(boss => spriteUrl(boss.rows, boss.colors))
]
// White cut-out edges turn any drawing into a sticker.
const STICKER =
  'drop-shadow(2px 0 var(--ng-cut)) drop-shadow(-2px 0 var(--ng-cut)) drop-shadow(0 2px var(--ng-cut)) drop-shadow(0 -2px var(--ng-cut))'
// Printed dots that fade in from one corner of a card.
const HALFTONE =
  'linear-gradient(315deg, transparent, var(--paper) 34%), radial-gradient(circle, var(--ng-dash) 1.6px, transparent 2px) 100% 100% / 9px 9px'

const FLAIR_RULES = `
body:has(§) {
  --ng-edge: #ffffff; --ng-cut: #ffffff; --ng-shade: #76549b55; --ng-dash: #dfb3d8; --ng-pop: #f5cfe5;
  --ng-pink: #a93a72; --ng-violet: #624977; --ng-marker: #fff0a0; --ng-on-world: #3d2b52;
  --ng-window: linear-gradient(110deg, #fffaff, #f8efff 66%, #ffeaf4);
  --ng-world: linear-gradient(145deg, #aa9be2 0%, #e7a8d2 42%, #bea7ed 72%, #96d8d8 100%);
  background: #b9a9e7;
}
.dark body:has(§) {
  --ng-edge: #b9a2f2; --ng-cut: #efe6ff; --ng-shade: #0d072f99; --ng-dash: #7b5fa9; --ng-pop: #6b2f73;
  --ng-pink: #ffa9d6; --ng-violet: #dccbff; --ng-marker: #7d4b95; --ng-on-world: #fff6ff;
  --ng-window: linear-gradient(110deg, #2f2459, #3a2b6d 66%, #4d2b5f);
  --ng-world: linear-gradient(145deg, #2b2164 0%, #64306f 42%, #36297c 72%, #1f5768 100%);
  background: #2b2164;
}
§ {
  --paper: #fffaff; --ink: #49415c; --muted: #766583; --line: #e6d4ec; --accent: #a8458f; --wash: #f5eafb;
  --field: #5a4175; --bag: #fffaff; --bag-print: var(--ng-pink); --bag-ink: var(--ink); --stamp: #c93872;
  /* Keep 780px for text inside the existing 30px card padding. */
  --reading-width: 840px;
  background: none;
}
.dark § { --paper: #2a2052; --ink: #f4edff; --muted: #c3b3df; --line: #4c3d7e; --accent: #ffa9d6; --wash: #372b68; --stamp: #ffe08a; }

/* The dotted sky, now with sun rays, drifting paper shapes and the bosses */
.ng-scene { position: fixed; z-index: 0; top: 0; left: 0; width: 100%; height: 100lvh; overflow: hidden; pointer-events: none; contain: strict; background: radial-gradient(circle, #ffffff6b 1.5px, transparent 1.7px) 0 0 / 19px 19px, var(--ng-world); }
.dark .ng-scene { background: radial-gradient(circle, #ffffff2e 1.5px, transparent 1.7px) 0 0 / 19px 19px, var(--ng-world); }
.ng-scene > * { position: absolute; }
.ng-scene-rays { left: 50%; top: 34vh; width: 210vmax; aspect-ratio: 1; margin: -105vmax 0 0 -105vmax; background: repeating-conic-gradient(#ffffff26 0 9deg, transparent 9deg 18deg); -webkit-mask: radial-gradient(circle, #000 8%, transparent 58%); mask: radial-gradient(circle, #000 8%, transparent 58%); animation: ng-ring-spin 180s linear infinite; }
.dark .ng-scene-rays { opacity: .4; }
.ng-scene-air { inset: 0; width: 100%; height: 100%; }
.ng-scene-stickers { inset: 0; }
.ng-scene-stickers i { position: absolute; width: 58px; height: 58px; background: center / contain no-repeat; filter: ${STICKER} drop-shadow(4px 5px 0 var(--ng-shade)); animation: ng-sticker-sway 6s ease-in-out infinite alternate; }
.ng-scene-stickers i:nth-child(1) { left: 4vw; top: 24vh; rotate: -12deg; }
.ng-scene-stickers i:nth-child(2) { right: 5vw; top: 17vh; rotate: 10deg; animation-delay: -2s; }
.ng-scene-stickers i:nth-child(3) { left: 2vw; top: 47vh; rotate: 8deg; animation-delay: -4s; }
.ng-scene-stickers i:nth-child(4) { right: 2vw; top: 42vh; rotate: -9deg; animation-delay: -1s; }
.ng-scene-stickers i:nth-child(5) { left: 3vw; top: 84vh; rotate: 14deg; animation-delay: -5s; }
.ng-scene-stickers i:nth-child(6) { right: 4vw; top: 60vh; rotate: 7deg; animation-delay: -3s; }
.ng-scene-stickers i:nth-child(7) { left: 6vw; top: 72vh; rotate: -7deg; animation-delay: -2.5s; }
.ng-scene-stickers i:nth-child(8) { right: 6vw; top: 88vh; rotate: 12deg; animation-delay: -4.5s; }
@media (max-width: 1500px) { .ng-scene-stickers { display: none; } }
/* The card with the character already fills the left side of a wide screen. */
@media (min-width: 1480px) { .ng-scene-stickers i:nth-child(-n + 3) { display: none; } }
@keyframes ng-sticker-sway { to { transform: translateY(-16px) rotate(9deg); } }
@supports (animation-timeline: scroll()) {
  .ng-scene-stickers { animation: ng-parallax linear both; animation-timeline: scroll(root); animation-range: 0 2600px; }
}
@keyframes ng-parallax { to { transform: translateY(-12vh); } }
/* A game needs the whole phone: the world behind it holds its breath. The
   entrances must still finish: they start invisible, and the theme can be
   switched on while a game is open. */
body:has(.medium-intro-stage.is-playing) :is(.ng-scene, .ng-hero, .ng-album) :not(.ng-hero-copy, .ng-character-panel) { animation-play-state: paused !important; }
.dark §::before { opacity: .55; }
.dark §::after { -webkit-text-stroke-color: #ffffff3d; }

/* Navigation: a thicker rainbow and party flags */
§ .medium-nav::after { height: 5px; }
.ng-bunting { position: absolute; z-index: 2; top: 95px; left: 0; right: 0; height: 34px; pointer-events: none; background: ${BUNTING} 50% 0 / 224px 34px repeat-x; filter: drop-shadow(0 3px 0 var(--ng-shade)); transform-origin: 50% 0; animation: ng-flags 3.6s ease-in-out infinite alternate; }
@keyframes ng-flags { from { transform: skewX(-2deg); } to { transform: skewX(2deg); } }
body:has(#medium-navigation.is-open) .ng-bunting { opacity: 0; }
§ .medium-home-intro { padding-top: 54px; }
§ .medium-nav :is(.medium-theme-toggle, .medium-menu-toggle) { border-radius: 12px; color: #fff6bd; }
§ .medium-submenu { border-color: var(--ng-edge); background: var(--paper); }

/* The hero keeps its composition: sun rays, a rainbow rim and a sticker cut */
.ng-hero {
  min-height: 526px; border: 5px solid transparent;
  background: linear-gradient(120deg, #765aa5, #9673b7 48%, #de93c2) padding-box, ${SPECTRUM} border-box;
  box-shadow: 0 0 0 4px #fff, 12px 12px 0 4px var(--ng-shade), 0 0 60px #ffd3f04d;
}
.dark .ng-hero { background: linear-gradient(120deg, #41307c, #6a448f 48%, #a9548f) padding-box, ${SPECTRUM} border-box; box-shadow: 0 0 0 4px var(--ng-edge), 12px 12px 0 4px var(--ng-shade), 0 0 60px #b48bff40; }
.ng-hero-rays { position: absolute; right: 19%; top: 48%; width: 1300px; aspect-ratio: 1; margin: -650px -650px 0 0; background: repeating-conic-gradient(#ffffff2b 0 8deg, transparent 8deg 16deg); -webkit-mask: radial-gradient(circle, #000 14%, transparent 62%); mask: radial-gradient(circle, #000 14%, transparent 62%); animation: ng-ring-spin 60s linear infinite; }
.ng-hero-copy { padding-bottom: 100px; }
.ng-wordmark { position: relative; }
.ng-wordmark::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 40%, #fff1ac 47%, #ff9fd0 52%, transparent 60%) 130% 0 / 260% 100% no-repeat; -webkit-mask: url('${LOGO}') left center / contain no-repeat; mask: url('${LOGO}') left center / contain no-repeat; animation: ng-foil 5s ease-in-out infinite; }
@keyframes ng-foil { 0%, 30% { background-position: 130% 0; } 75%, 100% { background-position: -60% 0; } }
.ng-character-panel { bottom: 62px; }
.ng-hero-echo { position: absolute; inset: 9% 1% 0 4%; border: 4px solid #fff; border-radius: 26px 7px 26px 7px; background: radial-gradient(circle, #ffffff66 2px, transparent 2.4px) 0 0 / 12px 12px, linear-gradient(145deg, #a8ebdf99, #c3aff499 55%, #fff1ac99); transform: rotate(3deg); box-shadow: 8px 8px 0 #4a2f6a4d; }
.ng-hero-art { filter: drop-shadow(2px 0 #fff) drop-shadow(-2px 0 #fff) drop-shadow(0 2px #fff) drop-shadow(0 -2px #fff) drop-shadow(7px 7px 0 #4a2f6a59); }
.ng-clear-chip { margin-top: 18px; }
.ng-hero-sticker { animation: ng-sticker-sway 3.4s ease-in-out infinite alternate; }
.ng-character-number { animation: ng-twinkle 1.8s ease-in-out infinite alternate; }
@keyframes ng-twinkle { to { transform: scale(1.35) rotate(45deg); } }
.ng-save-data > div { padding: 7px 14px 8px; border: 2px solid #ffffff80; border-radius: 12px 4px 12px 4px; background: #4a2f6a4d; }
.ng-walker { position: absolute; z-index: 4; left: 0; bottom: 22px; width: 62px; height: 64px; padding: 0; border: 0; background: none; cursor: pointer; animation: ng-walk 34s linear infinite; }
.ng-walker-hop, .ng-walker i { display: block; }
.ng-walker i { width: 50px; height: 50px; margin: 8px auto 0; background: center / contain no-repeat; filter: ${STICKER.replaceAll('var(--ng-cut)', '#fff')}; animation: ng-turn 34s steps(1) infinite, ng-waddle 420ms ease-in-out infinite alternate; }
@keyframes ng-walk { 0%, 100% { left: 2%; } 48%, 52% { left: calc(98% - 62px); } }
@keyframes ng-turn { 0% { scale: -1 1; } 50% { scale: 1 1; } }
@keyframes ng-waddle { from { rotate: -5deg; } to { rotate: 5deg; translate: 0 -3px; } }
.ng-walker.is-hopping, .ng-walker.is-hopping i { animation-play-state: paused; }
.ng-walker-line { position: absolute; left: 50%; bottom: 70px; translate: -50% 0; padding: 5px 13px; border: 3px solid #fff; border-radius: 16px 16px 16px 4px; background: #fff3a9; color: #7d4a78; font-size: 14px; font-weight: 700; white-space: nowrap; opacity: 0; transition: opacity 140ms; pointer-events: none; }
.ng-walker.is-hopping .ng-walker-line { opacity: 1; }
.ng-walker:focus-visible { outline: 3px solid #fff0b3; outline-offset: 2px; border-radius: 14px; }

/* The sticker album */
.ng-album { position: relative; margin: 30px 5px 0 0; border: 4px solid var(--ng-edge); border-radius: 20px 6px 20px 6px; background: radial-gradient(circle, var(--ng-dash) 1.3px, transparent 1.6px) 0 0 / 14px 14px, var(--ng-window); box-shadow: 8px 8px 0 var(--ng-shade); color: var(--ng-violet); }
.ng-album h3 { display: flex; align-items: center; gap: 12px; margin: 0; padding: 10px 22px; border-radius: 15px 2px 0 0; background: #68487f; color: #fff2bb; font: 700 14px monospace; letter-spacing: .1em; }
.ng-album h3 b { font: 700 15px 'Noto Sans SC', sans-serif; color: #fff; letter-spacing: .04em; }
.ng-album h3 span { margin-left: auto; font-size: 16px; }
.ng-album ul { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 20px 20px 6px; list-style: none; }
.ng-album li { padding: 12px 2px 8px; border: 2px dashed var(--ng-dash); border-radius: 14px; background: var(--ng-slot, #fffaffb3); text-align: center; font-size: 13px; font-weight: 500; }
.dark .ng-album { --ng-slot: #20184799; }
.ng-album li i { display: block; height: 46px; margin: 0 auto 7px; background: center / contain no-repeat; }
.ng-album li[data-lit='false'] i { filter: brightness(0) opacity(.2); }
.dark .ng-album li[data-lit='false'] i { filter: brightness(0) invert(1) opacity(.22); }
.ng-album li[data-lit='true'] { border: 3px solid var(--ng-edge); background: linear-gradient(145deg, #fff1ac, #ffd3ea 55%, #c9f3ec); color: #5a4175; box-shadow: 4px 4px 0 var(--ng-shade); }
.ng-album li[data-lit='true']:nth-child(odd) { rotate: -3deg; }
.ng-album li[data-lit='true']:nth-child(even) { rotate: 3deg; }
.ng-album li[data-lit='true'] i { filter: ${STICKER.replaceAll('var(--ng-cut)', '#fff')}; animation: ng-sticker-sway 1.7s calc(var(--n) * -.2s) ease-in-out infinite alternate; }
.ng-album p { margin: 0; padding: 8px 20px 16px; text-align: center; font-size: 14px; }

/* Windows gain a rainbow rim; cards become foil trading cards */
§ .medium-masthead { margin-top: 28px; border-width: 4px; box-shadow: 0 0 0 4px #c3aff4, 10px 10px 0 4px var(--ng-shade); }
§ .medium-intro-content { padding: 0 14px 16px 4px; }
§ .medium-bag-title { background: linear-gradient(100deg, var(--ng-pink) 20%, #a46fd6 45%, #e0659f 60%, var(--ng-pink) 85%) 0 0 / 230% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; filter: drop-shadow(3px 3px 0 var(--ng-pop)); animation: ng-shimmer 7s ease-in-out infinite alternate; }
@keyframes ng-shimmer { to { background-position: 100% 0; } }
@property --ng-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes ng-turn-angle { to { --ng-angle: 360deg; } }
§ .medium-portrait-frame { padding: 6px; background: conic-gradient(from var(--ng-angle), #f3a9cf, #fff1ac, #9fdcdc, #ba9bdf, #f3a9cf); animation: ng-turn-angle 7s linear infinite; }
§ .medium-post { counter-increment: ng-stage; overflow: hidden; border-width: 4px; border-top-width: 4px; border-top-color: var(--ng-edge); padding-top: 38px; background: ${HALFTONE}, var(--paper); box-shadow: 7px 7px 0 var(--ng-shade); transition: transform 240ms cubic-bezier(.2, .8, .2, 1), box-shadow 240ms; }
§ .medium-route-content { counter-reset: ng-stage; }
§ .medium-post:is(:nth-child(3n), :nth-child(3n + 2)) { border-top-color: var(--ng-edge); }
§ .medium-post::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 9px; background: ${SPECTRUM} 0 0 / 200% 100%; animation: ng-nav-spectrum 9s linear infinite; }
§ .medium-post::after { content: ''; position: absolute; z-index: 2; inset: 0; pointer-events: none; opacity: 0; transition: opacity 240ms; mix-blend-mode: soft-light; background: radial-gradient(circle at var(--px, 50%) var(--py, 0%), #fff, transparent 50%), repeating-linear-gradient(115deg, #a8ebdf 0 40px, #fff1ac 80px, #f3acd3 120px, #c3aff4 160px, #a8ebdf 200px); }
§ .medium-post-date::before { content: 'STAGE ' counter(ng-stage, decimal-leading-zero); display: inline-block; margin-bottom: 8px; padding: 2px 8px; border-radius: 7px 2px 7px 2px; background: #68487f; color: #fff2bb; font: 700 12px/1.5 monospace; white-space: nowrap; }
§ .medium-post-cover { border: 4px solid var(--ng-edge); box-shadow: 0 0 0 2px #c3aff4, 5px 5px 0 2px var(--ng-shade); }
§ :is(.medium-post-meta a, .medium-post-meta .medium-writing-label) { position: relative; z-index: 3; }
§ .medium-post-meta .medium-post-tag { padding: 1px 9px; border-radius: 8px; background: var(--wash); }
@media (hover: hover) and (pointer: fine) {
  § .medium-post:hover { transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(-6px); box-shadow: 0 0 0 4px #fff1ac, 13px 15px 0 4px var(--ng-shade); }
  § .medium-post:hover::after { opacity: .75; }
}
§ .medium-post:active { transform: scale(.985); }
@supports (animation-timeline: view()) {
  § :is(.medium-post, .medium-post:nth-child(3n), .medium-post:nth-child(3n + 2), .medium-archive-group) { animation: ng-deal linear both; animation-delay: 0s; animation-timeline: view(); animation-range: entry 0% entry 62%; }
  § .medium-post:nth-child(even) { --deal: 4deg; }
}
@keyframes ng-deal { from { opacity: .25; translate: 0 64px; rotate: var(--deal, -4deg); scale: .93; } 80% { scale: 1.015; } }
§ .medium-topics { gap: 11px; padding: 22px 0 26px; }
§ .medium-topics a { border-width: 3px; border-radius: 14px 5px 14px 5px; box-shadow: 4px 4px 0 var(--ng-shade); transition: transform 160ms, box-shadow 160ms; }
§ .medium-topics a:nth-child(4n + 1) { border-bottom-color: #f3acd3; } § .medium-topics a:nth-child(4n + 2) { border-bottom-color: #ffe79a; } § .medium-topics a:nth-child(4n + 3) { border-bottom-color: #a8ebdf; } § .medium-topics a:nth-child(4n) { border-bottom-color: #c3aff4; }
@media (hover: hover) { § .medium-topics a:hover { transform: translate(-2px, -4px) rotate(-2deg); box-shadow: 7px 9px 0 var(--ng-shade); } }

/* Headings on the sky become name plates */
§ .medium-list-heading { position: relative; width: fit-content; max-width: 100%; margin: 58px 0 26px; padding: 12px 30px 14px 24px; border: 4px solid var(--ng-edge); border-radius: 18px 5px 18px 5px; background: linear-gradient(110deg, #68487f, #a060a2 70%, #d580b4); color: #fff; box-shadow: 0 0 0 4px #c3aff4, 9px 9px 0 4px var(--ng-shade); }
§ .medium-list-heading h1::before { content: '✦'; margin-right: 12px; color: #fff1ac; }
§ .medium-list-heading :is(p, h1 span) { color: #fff2bb; }

/* Articles: a festive title page, then plain paper to read on */
§ .medium-article-header { position: relative; margin-top: 58px; border-width: 4px; background: ${HALFTONE}, var(--paper); box-shadow: 0 0 0 4px #c3aff4, 10px 10px 0 4px var(--ng-shade); }
§ .medium-article-header::before { padding-bottom: 14px; border: 0; background: ${SPECTRUM} 0 100% / 200% 5px repeat-x; animation: ng-nav-spectrum 9s linear infinite; }
§ .medium-article-header::after { content: '✦'; position: absolute; right: -17px; top: -26px; color: #ffe98a; font: 58px/1 sans-serif; -webkit-text-stroke: 3px #fff; filter: drop-shadow(4px 4px 0 var(--ng-shade)); animation: ng-twinkle 2.4s ease-in-out infinite alternate; }
§ #notion-article { border: 4px solid var(--ng-edge); box-shadow: 9px 9px 0 var(--ng-shade); }
§ #article-wrapper :is(.notion-h1, .notion-h2) .notion-h-title { background: linear-gradient(transparent 62%, var(--ng-marker) 62% 93%, transparent 93%); -webkit-box-decoration-break: clone; box-decoration-break: clone; padding-inline: 2px; }
§ #article-wrapper .notion-h1 .notion-h-title::before { content: '✦ '; color: #e58fb8; }
§ #article-wrapper .notion-hr { position: relative; height: 24px; border: 0; opacity: 1; background: linear-gradient(90deg, var(--ng-dash) 60%, transparent 0) 0 50% / 14px 3px repeat-x; }
§ #article-wrapper .notion-inline-code { background: var(--wash); color: var(--ng-pink); }
§ #article-wrapper .notion-callout { box-shadow: inset 0 0 0 2px var(--line); }
§ .medium-article-end { border: 4px solid var(--ng-edge); box-shadow: 9px 9px 0 var(--ng-shade); }
§ .medium-article-around { gap: 14px; border: 0; }
§ .medium-article-around > div, § .medium-article-around .medium-next-article { padding: 14px 18px; border: 3px dashed var(--ng-dash); border-radius: 16px 5px 16px 5px; background: var(--wash); }
§ .medium-catalog { border: 4px solid var(--ng-edge); background: var(--paper); box-shadow: 0 0 0 3px #c3aff4, 7px 7px 0 3px var(--ng-shade); }
§ .medium-toc-panel .medium-catalog { padding: 0; border: 0; box-shadow: none; }
§ .medium-toc-panel { border: 4px solid var(--ng-edge); }
§ :is(.medium-to-top, .medium-toc-toggle) { border: 3px solid var(--ng-edge); background: #68487f; color: #fff2bb; box-shadow: 4px 4px 0 var(--ng-shade); }
§ #comment .tk-comment { background: var(--wash); }
.ng-progress { display: none; }
@supports (animation-timeline: scroll()) {
  body:has(§.medium-reading) .ng-progress { display: block; position: fixed; z-index: 60; top: 0; left: 0; right: 0; height: 7px; pointer-events: none; background: #48335f99; }
  .ng-progress::before { content: ''; position: absolute; inset: 0 0 2px; background: ${SPECTRUM}; transform-origin: 0 0; animation: ng-read linear both; animation-timeline: scroll(root); }
  .ng-progress i { position: absolute; top: 2px; left: 0; width: 26px; height: 26px; background: center / contain no-repeat; filter: ${STICKER.replaceAll('2px', '1px').replaceAll('var(--ng-cut)', '#fff')}; scale: -1 1; animation: ng-read-run linear both; animation-timeline: scroll(root); }
}
@keyframes ng-read { from { transform: scaleX(0); } }
/* Off stage until the reader sets out, so it never covers the logo. */
@keyframes ng-read-run { 0%, 2% { left: 0; opacity: 0; } 5% { opacity: 1; } 100% { left: calc(100% - 28px); } }

/* The archive: candy towers, each with a star on top */
§ .medium-archive-chart { height: 280px; border-width: 4px; padding: 20px 26px 46px; background: radial-gradient(circle, var(--ng-dash) 1.3px, transparent 1.6px) 0 0 / 14px 14px, var(--ng-window); box-shadow: 8px 8px 0 var(--ng-shade); }
§ .medium-archive-chart > * { padding-top: 52px; }
/* The number floats over the star, so the tower keeps its true height. */
§ .medium-archive-chart b { z-index: 1; height: 0; font-weight: 700; transform: translateY(-48px); }
§ .medium-archive-chart i { position: relative; border: 3px solid var(--ng-edge); border-bottom: 0; background: repeating-linear-gradient(transparent 0 17px, #ffffff59 17px 20px), linear-gradient(#f0a3cb, #a98bdd); box-shadow: 4px 0 0 var(--ng-shade); }
§ .medium-archive-chart > a i::before { content: '✦'; position: absolute; left: 50%; bottom: calc(100% + 2px); translate: -50% 0; color: #f4c84a; font: normal 21px/1 sans-serif; }
§ .medium-archive-gap i { display: none; }
§ .medium-archive-chart > a:nth-child(3n) i { background: repeating-linear-gradient(transparent 0 17px, #ffffff59 17px 20px), linear-gradient(#a8ebdf, #7fb6e0); } § .medium-archive-chart > a:nth-child(3n + 1) i { background: repeating-linear-gradient(transparent 0 17px, #ffffff59 17px 20px), linear-gradient(#ffe79a, #f3a9c4); }
§ .medium-archive-chart a { transition: transform 200ms; }
§ .medium-archive-chart a:is(:hover, :focus-visible) { transform: translateY(-5px); }
§ .medium-archive-chart a:is(:hover, :focus-visible) i { background: #68487f; }
§ :is(.medium-archive-group, .medium-taxonomy, .medium-not-found, .medium-route-loading) { position: relative; border: 4px solid var(--ng-edge); border-radius: 18px 5px 18px 5px; background: ${HALFTONE}, var(--paper); box-shadow: 8px 8px 0 var(--ng-shade); }
§ .medium-archive-year { width: fit-content; height: fit-content; background: linear-gradient(transparent 58%, var(--ng-marker) 58% 92%, transparent 92%); }

/* Search, tags, 404, loading, footer */
§ .medium-search-page { padding-top: 0; }
§ .medium-search-panel { margin-top: 58px; border: 4px solid var(--ng-edge); border-radius: 20px 6px 20px 6px; background: var(--ng-window); color: var(--ink); box-shadow: 0 0 0 4px #c3aff4, 10px 10px 0 4px var(--ng-shade); }
§ .medium-search-field { border: 3px solid #c3aff4; border-radius: 16px; background: var(--paper); }
§ .medium-search-field:focus-within { border-color: #f08fc0; box-shadow: 0 0 0 4px #fff1ac; }
§ .medium-search-submit { border-radius: 11px; background: #86519f; color: #fffaff; }
§ :is(.medium-search-count, .medium-search-feedback) { width: fit-content; max-width: 100%; padding: 8px 16px; border: 3px solid var(--ng-edge); border-radius: 14px 5px 14px 5px; background: var(--paper); color: var(--ng-violet); box-shadow: 4px 4px 0 var(--ng-shade); }
§ .medium-search-highlight { background: #fff0a3; color: #63406d; }
§ .medium-search-empty { border: 4px solid var(--ng-edge); background: var(--paper); color: var(--ink); box-shadow: 8px 8px 0 var(--ng-shade); }
§ .medium-taxonomy { margin-top: 58px; }
§ .medium-search-panel .medium-taxonomy { margin: 0; border: 0; background: none; box-shadow: none; }
§ :is(.medium-tag-link, .medium-category-link) { border: 2px solid var(--ng-dash); border-radius: 13px 5px 13px 5px; transition: transform 160ms; }
@media (hover: hover) { § :is(.medium-tag-link, .medium-category-link):hover { transform: translateY(-3px) rotate(-2deg); } }
§ .medium-not-found { margin-top: 64px; text-align: center; }
§ .medium-not-found-code { color: var(--ng-pink); text-shadow: 4px 4px 0 var(--ng-pop), 8px 8px 0 #c3aff4; }
§ .medium-not-found-actions { justify-content: center; }
§ .medium-not-found::after, § .medium-route-loading::after { content: ''; display: block; width: 64px; height: 64px; background: url("${HEDGEHOG_URL}") center / contain no-repeat; animation: ng-hop 640ms ease-in-out infinite; }
§ .medium-not-found::after { margin: 24px auto 0; }
§ .medium-route-loading { margin-top: 58px; padding: 32px 30px; }
§ .medium-route-loading::after { position: absolute; right: 28px; top: 22px; width: 46px; height: 46px; }
@keyframes ng-hop { 40% { transform: translateY(-12px) rotate(-8deg); } 80% { transform: scale(1.12, .86); } }
§ .medium-route-progress { height: 5px; }
§ .medium-route-progress::after { background: ${SPECTRUM}; }
§ .medium-pagination { padding: 8px 12px; border: 4px solid var(--ng-edge); border-radius: 18px 5px 18px 5px; background: var(--paper); box-shadow: 6px 6px 0 var(--ng-shade); }
§ .medium-footer { position: relative; margin-block: 86px 110px; border: 4px solid var(--ng-edge); background: ${HALFTONE}, var(--paper); box-shadow: 8px 8px 0 var(--ng-shade); }
§.medium-reading .medium-footer { margin-block: 86px 110px; }
§ .medium-footer::after { content: ''; position: absolute; left: 20px; bottom: calc(100% + 1px); width: min(420px, 88%); height: 40px; pointer-events: none; background: ${PARADE.map((url, i) => `url("${url}") ${i * 12.5}% 100% / 36px 36px no-repeat`).join(', ')}; filter: ${STICKER}; animation: ng-crowd 520ms steps(2) infinite; }
@keyframes ng-crowd { to { transform: translateY(-5px); } }

/* The switch, the menu and the character card */
§ .ng-touch-switch[aria-pressed='true'] { border: 3px solid var(--ng-edge); background: linear-gradient(120deg, #fff1ac, #ffd3ea); color: #6d3f6f; box-shadow: 4px 4px 0 var(--ng-shade); }
body:has(§) .ng-context-menu { border: 3px solid var(--ng-edge); border-radius: 14px 5px 14px 5px; background: #fffaff; box-shadow: 8px 8px 0 var(--ng-shade); }
body:has(§) .ng-context-menu :is(p, small) { font-size: 11px; }
.dark body:has(§) .ng-context-menu { background: #2a2052; color: #f4edff; }
.dark body:has(§) .ng-context-menu :is(button, a) { background: none; color: #f4edff; }
.dark body:has(§) .ng-context-menu :is(button, a):is(:hover, :focus-visible) { background: #43357c; outline-color: #7b5fa9; }
.dark body:has(§) .ng-context-menu :is(p, small) { color: #c3b3df; }
.dark body:has(§) .ng-context-menu :is(div, hr) { border-color: #4c3d7e; }
.dark body:has(§) .ng-context-heading { color: #ffa9d6; }
/* Below this width the side lettering would run over the cards. */
@media (max-width: 1120px) { .ng-edge-mark { display: none; } }
.ng-card-art { filter: ${STICKER.replaceAll('var(--ng-cut)', '#fff')}; }
.dark .ng-edge-mark { opacity: .7; }

@media (max-width: 767px) {
  .ng-bunting { top: 79px; background-size: 168px 26px; }
  § .medium-home-intro { padding-top: 42px; }
  .ng-hero { min-height: 0; border-width: 4px; margin: 0 8px 0 4px; padding-bottom: 92px; box-shadow: 0 0 0 3px #fff, 7px 7px 0 3px var(--ng-shade); }
  .dark .ng-hero { box-shadow: 0 0 0 3px var(--ng-edge), 7px 7px 0 3px var(--ng-shade); }
  .ng-hero-copy { padding-bottom: 0; }
  .ng-hero-copy > dl { z-index: 2; }
  .ng-character-panel { bottom: auto; }
  .ng-hero-rays { top: 44%; right: 26%; }
  .ng-hero-echo { border-width: 3px; box-shadow: 5px 5px 0 #4a2f6a4d; }
  .ng-hero-footer { flex-wrap: nowrap; white-space: nowrap; }
  .ng-album { margin: 24px 8px 0 4px; }
  .ng-album h3 { padding-inline: 16px; }
  .ng-album ul { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 16px 14px 4px; }
  § .medium-nav .logo::after { letter-spacing: .06em; }
  § .medium-masthead { margin-top: 24px; }
  § .medium-post { margin-right: 7px; padding: 34px 17px 20px; }
  § .medium-post-date { align-items: center; }
  § .medium-post-date::before { margin: 0 4px 0 0; }
  § .medium-article-header { margin: 46px 8px 22px 4px; padding: 20px 14px; }
  § .medium-article-header::after { right: -6px; font-size: 44px; }
  § :is(#notion-article, .medium-article-end) { width: calc(100% - 8px); margin-left: 0; }
  § .medium-article-around { grid-template-columns: minmax(0, 1fr); }
  § .medium-article-around .medium-next-article { grid-column: 1; }
  § .medium-archive-chart { height: 240px; padding: 16px 12px 44px; }
  § .medium-archive-chart i { border-width: 2px; border-bottom: 0; }
  § .medium-list-heading { margin-top: 46px; }
  § :is(.medium-search-panel, .medium-taxonomy) { margin-top: 46px; margin-right: 8px; margin-left: 4px; }
  § .medium-footer::after { left: 10px; background-size: 30px 30px; }
}

/* The celebration after a win */
.ng-unlock-opening { position: fixed; z-index: 200; inset: 0; overflow: hidden; contain: strict; color: #fff; text-align: center; opacity: 0; visibility: hidden; }
.ng-unlock-opening[data-stage='cover'] { animation: ng-show-hold 700ms both; }
.ng-unlock-opening[data-stage='reveal'] { --at: 2900ms; animation: ng-show-hold 3700ms both; }
.ng-unlock-opening[data-stage='reveal'][data-show='short'] { --at: 800ms; animation-duration: 1600ms; }
.ng-unlock-opening[data-stage='reveal'][data-show='skipped'] { --at: 0ms; animation: ng-show-exit 800ms both; }
@keyframes ng-show-hold { 0%, 99% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; } }
@keyframes ng-show-exit { 0%, 99% { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; } }
/* Four pastel strips sweep in ahead of the sunburst and leave in reverse. */
.ng-show-bands i { position: absolute; top: -2%; bottom: -2%; left: -30%; width: 160%; border-inline: 7px solid #fff; transform: skewX(-14deg); background: #fff1ac; }
.ng-show-bands i:nth-child(2) { background: #a8ebdf; } .ng-show-bands i:nth-child(3) { background: #f3acd3; } .ng-show-bands i:nth-child(4) { background: #c3aff4; }
.ng-show-bands .is-sun { overflow: hidden; background: #a681c9; }
.ng-show-bands b { position: absolute; left: 50%; top: 50%; width: 260vmax; aspect-ratio: 1; margin: -130vmax 0 0 -130vmax; background: repeating-conic-gradient(#a681c9 0 12deg, #d59cc8 12deg 24deg); animation: ng-ring-spin 40s linear infinite; }
.ng-show-bands .is-sun::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, #ffffff40 2px, transparent 2.4px) 0 0 / 16px 16px; }
.ng-show-bands i:nth-child(1) { --i: 0; } .ng-show-bands i:nth-child(2) { --i: 1; } .ng-show-bands i:nth-child(3) { --i: 2; } .ng-show-bands i:nth-child(4) { --i: 3; } .ng-show-bands i:nth-child(5) { --i: 4; }
[data-stage='cover'] .ng-show-bands i { animation: ng-band-in 380ms calc(var(--i) * 72ms) cubic-bezier(.3, .8, .3, 1) both; }
[data-stage='reveal'] .ng-show-bands i { animation: ng-band-out 440ms calc(var(--at) + (4 - var(--i)) * 78ms) cubic-bezier(.6, 0, .8, .4) forwards; }
@keyframes ng-band-in { from { transform: translateX(-108%) skewX(-14deg); } }
@keyframes ng-band-out { to { transform: translateX(108%) skewX(-14deg); } }
.ng-show-title { position: absolute; z-index: 3; left: 50%; top: 44%; width: min(620px, 82vw); translate: -50% -50%; rotate: -4deg; }
[data-stage='cover'] .ng-show-title { opacity: 0; }
[data-stage='reveal'] .ng-show-title { animation: ng-title-in 620ms 120ms cubic-bezier(.2, 1.7, .4, 1) both, ng-title-out 340ms calc(var(--at) - 60ms) ease-in forwards; }
[data-show='skipped'][data-stage='reveal'] .ng-show-title { animation: ng-title-out 260ms ease-in both; }
@keyframes ng-title-in { from { opacity: 0; transform: scale(2.6) rotate(10deg); } }
@keyframes ng-title-out { to { opacity: 0; transform: translateX(60vw) rotate(6deg); } }
.ng-show-title > span:first-child { display: block; padding-bottom: 18px; margin-bottom: 24px; border-bottom: 4px dashed #fff; font: 700 clamp(13px, 2.4vw, 18px) monospace; letter-spacing: .16em; }
.ng-show-title .ng-wordmark { width: 100%; background-position: center; filter: drop-shadow(5px 5px 0 #7a4f9f) drop-shadow(5px 5px 0 #f3acd3); }
.ng-show-title .ng-wordmark::after { -webkit-mask-position: center; mask-position: center; animation-duration: 2.4s; }
.ng-show-title p { margin: 28px auto 0; width: fit-content; padding: 8px 18px; border: 3px solid #fff; border-radius: 14px 5px 14px 5px; background: #fff3a9; color: #6d3f6f; font-size: 14px; font-weight: 700; }
.ng-unlock-touch-hint { display: none; }
@media (max-width: 768px), (hover: none), (pointer: coarse) { .ng-show-title .ng-unlock-desktop-hint { display: none; } .ng-unlock-touch-hint { display: block; } }
.ng-show-burst, .ng-show-confetti { position: absolute; z-index: 2; inset: 0; }
.ng-show-burst i { position: absolute; left: 50%; top: 44%; margin: -30px 0 0 -30px; width: 60px; font: normal clamp(28px, 6vmin, 52px)/60px sans-serif; animation: ng-burst 1100ms 330ms cubic-bezier(.1, .8, .3, 1) both; }
@keyframes ng-burst { from { opacity: 1; transform: rotate(var(--angle)) translateY(0) scale(.2); } 65% { opacity: 1; } to { opacity: 0; transform: rotate(var(--angle)) translateY(calc(var(--far) * -1)) scale(1) rotate(120deg); } }
.ng-show-confetti i { position: absolute; top: -6vh; left: var(--x); font: normal 22px/1 sans-serif; animation: ng-confetti 2300ms calc(450ms + var(--wait)) cubic-bezier(.3, .3, .7, 1) both; }
@keyframes ng-confetti { 0% { opacity: 0; transform: none; } 6% { opacity: 1; } 100% { opacity: 1; transform: translate3d(var(--drift), 114vh, 0) rotate(var(--turn)); } }
.ng-show-parade { position: absolute; z-index: 2; bottom: 8vh; left: 0; width: 100%; height: 72px; }
.ng-show-parade i { position: absolute; bottom: 0; left: 0; width: clamp(38px, 9vw, 66px); height: clamp(38px, 9vw, 66px); background: center bottom / contain no-repeat; filter: ${STICKER.replaceAll('var(--ng-cut)', '#fff')}; animation: ng-parade 1900ms calc(300ms + (8 - var(--n)) * 175ms) linear both; }
.ng-show-parade i:last-child { scale: -1 1; }
@keyframes ng-parade { 0% { translate: -16vw 0; } 10%, 30%, 50%, 70%, 90% { transform: translateY(-20px) rotate(7deg); } 0%, 20%, 40%, 60%, 80% { transform: none; } 100% { translate: 104vw 0; transform: none; } }
[data-show='skipped'] :is(.ng-show-parade, .ng-show-confetti, .ng-show-burst) { opacity: 0; transition: opacity 160ms; }

@media (prefers-reduced-motion: reduce) {
  .ng-scene *, .ng-bunting, .ng-hero *, .ng-hero *::after, .ng-album *, .ng-unlock-opening *, .ng-unlock-opening *::after { animation: none !important; transition: none !important; }
  .ng-unlock-opening .ng-show-title { opacity: 1 !important; }
  .ng-show-parade, .ng-show-confetti, .ng-show-burst { display: none; }
  .ng-unlock-opening[data-stage='cover'] { animation: ng-show-hold 1ms both; }
  .ng-unlock-opening[data-stage='reveal'], .ng-unlock-opening[data-stage='reveal'][data-show='short'] { animation: ng-show-hold 1200ms both; }
  .ng-unlock-opening[data-stage='reveal'][data-show='skipped'] { animation: ng-show-exit 1ms both; }
  .ng-progress { display: none !important; }
  .ng-walker { left: 12%; }
}
@media print { .ng-scene, .ng-bunting, .ng-album, .ng-progress { display: none !important; } }
`

/** § stands for the themed page root, so every rule outweighs the plain blog. */
export const NEW_GAME_CSS = (BASE_RULES + FLAIR_RULES).replaceAll(
  '§',
  '#theme-medium.medium-newgame'
)
