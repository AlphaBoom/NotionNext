import CONFIG from './config'
import { themeConsoleStyle } from '@/lib/themeConsoleStyle'

// 「薬箋」是药方纸：界面取自日本药局的药袋，白纸、蓝色印刷、一枚红色印章。
// Keep the reading system scoped to Medium; other themes and Notion data stay independent.
const Style = () => (
  <style jsx global>{`
    ${themeConsoleStyle('medium', CONFIG)}

    body:has(#theme-medium) { --medium-page-paper: #ffffff; background: var(--medium-page-background, var(--medium-page-paper)); }
    .dark body:has(#theme-medium) { --medium-page-paper: #0c1738; }
    body:has(#theme-medium) #canvasRibbon { display: none; }
    #theme-medium {
      --paper: var(--medium-page-paper);
      --reading-width: 760px;
      --ink: #14224f;
      --muted: #53608a;
      --line: #c3cdea;
      --accent: #2145a8;
      --wash: #edf2ff;
      --field: #2145a8;
      --bag: #ffffff;
      --bag-print: #2145a8;
      --bag-ink: #14224f;
      --stamp: #cf2e26;
      --print: 'Shippori Antique B1', 'Noto Sans SC', 'Hiragino Sans', sans-serif;
      position: relative;
      z-index: 1;
      min-height: 100vh;
      overflow-x: clip;
      background: var(--medium-page-background, var(--paper));
      color: var(--ink);
      font-family: 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
      font-size: 16px;
      font-weight: 400;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    .dark #theme-medium {
      --ink: #e6ebfb;
      --muted: #a5b1d8;
      --line: #33457f;
      --accent: #9db7ff;
      --wash: #14214d;
      --field: #16265c;
      --bag: #e9eeff;
      --stamp: #ff8a7d;
    }
    #theme-medium *, #theme-medium *::before, #theme-medium *::after { box-sizing: border-box; }
    #theme-medium :is(a, button) { -webkit-tap-highlight-color: transparent; transition: color 150ms, background-color 150ms; }
    #theme-medium :is(a, button):focus-visible { outline: 3px solid var(--stamp); outline-offset: 3px; border-radius: 2px; }
    #theme-medium a { text-underline-offset: .22em; }
    /* The games colour their own buttons. :where() keeps this rule's weight as it was. */
    #theme-medium :is(a, button):not(:where(.medium-survivors *, .medium-runner *)):hover { color: var(--accent); }
    #theme-medium sup { margin-left: 3px; font-size: 12px; font-weight: 400; line-height: 0; color: var(--muted); }
    #theme-medium ::selection { background: #cddaff; color: #14224f; }
    #theme-medium .medium-skip-link {
      position: fixed; left: 20px; top: -100px; z-index: 100;
      padding: 12px 20px; background: var(--paper); border: 2px solid var(--accent);
    }
    #theme-medium .medium-skip-link:focus { top: 12px; }
    #theme-medium .medium-button {
      display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border-radius: 4px;
      background: var(--accent); color: var(--paper); font-weight: 500;
    }
    #theme-medium .medium-button:hover { color: var(--paper); filter: brightness(1.12); }
    #theme-medium .medium-button.is-secondary { background: transparent; color: var(--accent); box-shadow: inset 0 0 0 2px var(--accent); }

    /* A label and its value, ruled like the front of a medicine bag. */
    #theme-medium .medium-rx { margin: 0; }
    #theme-medium .medium-rx :is(dt, dd) { margin: 0; }

    /* Masthead and navigation */
    #theme-medium .medium-nav { position: relative; z-index: 40; background: var(--field); color: #fff; }
    #theme-medium .medium-nav-inner {
      max-width: 1000px; margin: 0 auto; min-height: 72px; padding: 0 20px;
      display: flex; align-items: center; gap: 16px;
    }
    #theme-medium .medium-logo-bar { flex: 1; min-width: 0; }
    #theme-medium .logo { font-family: var(--print); font-size: 22px; color: #fff; white-space: nowrap; }
    #theme-medium #medium-navigation > ul { display: flex; align-items: center; gap: 4px; margin: 0; padding: 0; }
    #theme-medium .medium-nav-item { position: relative; list-style: none; font-size: 15px; font-weight: 500; }
    #theme-medium .medium-nav-item > :is(a, button) { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px; border-radius: 4px; white-space: nowrap; color: #fff; }
    #theme-medium .medium-nav-item > :is(a, button):hover { background: #ffffff24; color: #fff; }
    #theme-medium .medium-nav-item.is-current > a { background: #fff; color: #2145a8; }
    #theme-medium .medium-nav-item i { font-size: 10px; }
    #theme-medium .medium-nav :is(a, button):focus-visible { outline-color: #fff; }
    #theme-medium .medium-submenu {
      position: absolute; right: 0; top: calc(100% + 6px); min-width: 190px; margin: 0; padding: 6px; list-style: none;
      border-radius: 4px; background: var(--paper); color: var(--ink);
      box-shadow: 0 0 0 1px var(--line), 0 12px 30px #0c173826; z-index: 50;
    }
    #theme-medium .medium-submenu[hidden] { display: none; }
    #theme-medium .medium-submenu a { display: block; padding: 10px 12px; border-radius: 3px; white-space: nowrap; }
    #theme-medium .medium-submenu a:hover { background: var(--wash); }
    #theme-medium :is(.medium-theme-toggle, .medium-menu-toggle) { display: grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; border-radius: 4px; color: #fff; }
    #theme-medium :is(.medium-theme-toggle, .medium-menu-toggle):hover { background: #ffffff24; color: #fff; }
    #theme-medium .medium-menu-toggle { display: none; }

    #theme-medium .medium-layout { position: relative; padding: 0 20px; }
    #theme-medium #container-inner { width: 100%; max-width: 960px; min-height: 65vh; margin: 0 auto; outline: none; padding: 0 0 64px; }
    #theme-medium.medium-full-width #container-inner { max-width: 1440px; }
    #theme-medium .medium-desktop-toc { display: none; position: absolute; left: calc(50% + 300px); top: 64px; bottom: 64px; width: 200px; }
    #theme-medium .medium-desktop-toc > .medium-catalog { position: sticky; top: 36px; }

    #theme-medium .medium-intro-stage {
      position: relative;
      overflow: clip;
      margin-inline: calc(50% - 50vw);
      background: var(--field);
      transition: height 440ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    #theme-medium .medium-intro-content {
      display: flow-root;
      width: min(960px, 100% - 44px);
      margin-inline: auto;
      scroll-margin-top: 16px;
    }
    #theme-medium .medium-intro-content.is-entering {
      animation: medium-intro-enter 320ms ease both;
    }
    #theme-medium .medium-intro-content.is-leaving {
      animation: medium-intro-leave 160ms ease both;
      pointer-events: none;
    }
    #theme-medium
      .medium-intro-stage.is-playing
      .medium-intro-content.is-entering {
      animation: medium-game-opening 460ms steps(1, end) both;
    }
    #theme-medium .medium-masthead.is-preparing .medium-portrait-frame {
      animation: medium-orbit-loading 1.2s linear infinite;
    }
    #theme-medium .medium-game-load-error {
      font-size: 14px;
      color: #cf2e26;
      margin-top: 12px;
    }
    @keyframes medium-orbit-loading {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
    /* A single aperture cut and scan sweep, without repeated flashes. */
    #theme-medium .medium-intro-stage.is-booting .medium-intro-content {
      animation: medium-game-cut 180ms steps(1, end) both;
    }
    #theme-medium .medium-intro-stage.is-booting::after {
      content: '';
      pointer-events: none;
      position: absolute;
      z-index: 3;
      inset: 0;
      background: linear-gradient(
        transparent 48%,
        var(--accent) 49%,
        var(--accent) 50%,
        transparent 51%
      );
      animation: medium-signal-cut 180ms ease-out both;
    }
    #theme-medium .medium-intro-stage.is-playing .medium-inline-game::after {
      content: '';
      pointer-events: none;
      position: absolute;
      z-index: 2;
      left: 0;
      right: 0;
      top: 0;
      height: 32px;
      background: linear-gradient(transparent, #cf2e2625, #ff8a7d70);
      animation: medium-scan-sweep 600ms cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    @keyframes medium-game-cut {
      0% {
        clip-path: inset(0);
      }
      35% {
        transform: translateX(-7px);
        clip-path: polygon(
          0 0,
          100% 0,
          100% 35%,
          12% 35%,
          12% 38%,
          100% 38%,
          100% 100%,
          0 100%
        );
      }
      70% {
        transform: translateX(4px);
        clip-path: inset(45% 0 43% 0);
      }
      100% {
        transform: none;
        clip-path: inset(50% 0);
      }
    }
    @keyframes medium-signal-cut {
      from {
        transform: scaleX(0.1);
      }
      to {
        transform: scaleX(1.4);
      }
    }
    @keyframes medium-game-opening {
      0% {
        clip-path: inset(49% 0);
        transform: translateX(-4px);
      }
      18% {
        clip-path: inset(24% 0);
        transform: translateX(3px);
      }
      35% {
        clip-path: inset(4% 0);
        transform: none;
      }
      55%,
      100% {
        clip-path: inset(0);
        transform: none;
      }
    }
    @keyframes medium-scan-sweep {
      0% {
        transform: translateY(0);
        opacity: 0.8;
      }
      90% {
        opacity: 0.5;
      }
      100% {
        transform: translateY(570px);
        opacity: 0;
      }
    }
    #theme-medium .medium-inline-game {
      padding-top: 24px;
    }
    #theme-medium .medium-game-return {
      border: 0;
      background: transparent;
      color: #fff;
      min-height: 44px;
      padding: 4px 0;
      font-size: 14px;
      cursor: pointer;
    }
    #theme-medium .medium-game-loading {
      min-height: 280px;
      display: grid;
      place-items: center;
      color: #fff;
      font-size: 13px;
    }
    @keyframes medium-intro-enter {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes medium-intro-leave {
      to {
        opacity: 0;
        transform: translateY(-8px);
      }
    }

    /* The home page opens on the bag itself. */
    #theme-medium .medium-masthead {
      position: relative; margin: 20px auto 0; max-width: 780px; padding: 34px clamp(20px, 6vw, 56px) 40px;
      background: var(--bag); color: var(--bag-print);
      clip-path: polygon(0 18px, 18px 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
    }
    #theme-medium .medium-masthead::before { content: ''; position: absolute; inset: 14px 0 auto; border-top: 2px dashed currentColor; opacity: .35; }
    #theme-medium .medium-bag-kind { display: flex; justify-content: space-between; gap: 16px; font-family: var(--print); font-size: 16px; }
    #theme-medium .medium-bag-title { margin: 8px 0 22px; font-family: var(--print); font-size: clamp(44px, 11.5vw, 92px); font-weight: 400; line-height: 1.12; letter-spacing: .02em; overflow-wrap: anywhere; }
    #theme-medium .medium-bag-body { display: flex; align-items: center; justify-content: space-between; gap: 32px; }
    #theme-medium .medium-bag-form { flex: 0 1 440px; min-width: 0; border-block: 2px solid currentColor; }
    #theme-medium .medium-bag-form > div { display: flex; gap: 22px; padding: 8px 0; border-top: 1px solid #2145a84d; }
    #theme-medium .medium-bag-form > div:first-child { border-top: 0; }
    #theme-medium .medium-bag-form dt { flex: 0 0 auto; min-width: 2em; }
    #theme-medium .medium-bag-form dd { min-width: 0; color: var(--bag-ink); font-weight: 500; overflow-wrap: anywhere; }
    #theme-medium .medium-bag-form a { color: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-decoration-color: #2145a866; }
    #theme-medium .medium-bag-form a:hover { color: #2145a8; }
    #theme-medium .medium-portrait { flex: 0 0 auto; }
    #theme-medium .medium-portrait-frame {
      display: block; padding: 5px; border: 3px solid #cf2e26; border-radius: 50%;
      transform: rotate(-9deg); transition: transform 220ms cubic-bezier(.2,.8,.2,1); cursor: pointer;
    }
    #theme-medium .medium-portrait-frame:focus-visible { border-radius: 50%; }
    #theme-medium .medium-portrait-frame:active { transform: rotate(-9deg) scale(.92); }
    @media (hover: hover) { #theme-medium .medium-portrait-frame:hover { transform: rotate(5deg) scale(1.06); } }
    #theme-medium .medium-avatar { pointer-events: none; display: block; width: 112px; height: 112px; object-fit: cover; border-radius: 50%; }
    #theme-medium .medium-avatar-monogram { display: grid; place-items: center; width: 112px; height: 112px; font-family: var(--print); font-size: 56px; color: #cf2e26; }

    #theme-medium .medium-topics { display: flex; flex-wrap: wrap; gap: 0 22px; padding: 20px 0 12px; font-size: 15px; }
    #theme-medium .medium-topics a { display: inline-flex; align-items: center; min-height: 44px; color: var(--muted); }
    #theme-medium .medium-topics a[aria-current] { color: var(--ink); font-weight: 700; box-shadow: inset 0 -3px var(--stamp); }

    /* Lists: the day first, then the post. */
    #theme-medium .medium-list-heading { padding: 44px 0 26px; }
    #theme-medium .medium-list-heading p { color: var(--muted); }
    #theme-medium :is(.medium-list-heading, .medium-taxonomy, .medium-search-panel) h1 { margin: 0; font-size: clamp(30px, 5vw, 40px); font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }
    #theme-medium .medium-list-heading h1 span { margin-left: 14px; font-size: 16px; font-weight: 400; color: var(--muted); }
    #theme-medium .medium-post { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 0 24px; padding: 28px 0; border-top: 1px solid var(--line); }
    #theme-medium .medium-post:first-child { border-top: 2px solid var(--accent); }
    #theme-medium .medium-post-with-cover { grid-template-columns: 92px minmax(0, 1fr) 180px; }
    #theme-medium .medium-post-date { display: block; font-family: var(--print); line-height: 1.2; color: var(--accent); }
    #theme-medium .medium-post-date b { display: block; font-size: 29px; font-weight: 400; }
    #theme-medium .medium-post-date span { font-size: 14px; }
    #theme-medium .medium-post-copy { min-width: 0; }
    #theme-medium .medium-post h2 { margin: 0; font-size: 22px; line-height: 1.45; font-weight: 700; overflow-wrap: anywhere; text-wrap: pretty; }
    #theme-medium .medium-post-summary { margin: 7px 0 0; font-size: 15px; line-height: 1.75; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    #theme-medium .medium-post-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; margin-top: 11px; font-size: 14px; color: var(--muted); }
    #theme-medium .medium-post-tag::before { content: '#'; margin-right: 2px; opacity: .6; }
    #theme-medium .medium-post-cover { width: 180px; aspect-ratio: 3 / 2; overflow: hidden; border-radius: 3px; background: var(--wash); }
    #theme-medium .medium-post-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }

    #theme-medium .medium-pagination {
      display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center; gap: 12px; margin: 36px 0 12px;
      color: var(--muted); font-size: 14px; font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    #theme-medium .medium-pagination-pages {
      display: flex; flex-wrap: nowrap; justify-content: center; gap: 4px; list-style: none;
      margin: 0; padding: 0;
    }
    #theme-medium .medium-pagination-number, #theme-medium .medium-pagination-gap {
      display: flex; align-items: center; justify-content: center;
      min-width: 40px; height: 44px; border-radius: 4px;
    }
    #theme-medium .medium-pagination-number:hover { background: var(--wash); }
    #theme-medium .medium-pagination-number[aria-current='page'] {
      background: var(--wash); color: var(--accent); font-weight: 600;
      box-shadow: inset 0 -2px var(--accent);
    }
    #theme-medium .medium-pagination-direction {
      display: flex; align-items: center; justify-content: center;
      width: 88px; max-width: 100%; min-height: 52px; padding: 0 12px; border-radius: 4px; white-space: nowrap;
    }
    #theme-medium .medium-pagination-direction:first-child { justify-self: start; }
    #theme-medium .medium-pagination-direction:last-child { justify-self: end; }
    #theme-medium .medium-pagination-direction[href]:hover { background: var(--wash); }
    #theme-medium .medium-pagination-direction[href]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    #theme-medium .medium-pagination-direction[aria-disabled='true'] { opacity: .35; }
    #theme-medium .medium-pagination-indicator {
      display: none; position: relative; align-items: center; justify-content: center;
      width: fit-content; justify-self: center; gap: 6px; min-height: 44px; padding: 0 12px; border-radius: 4px;
    }
    #theme-medium .medium-pagination-indicator:hover { background: var(--wash); }
    #theme-medium .medium-pagination-indicator:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
    #theme-medium .medium-pagination-indicator select {
      position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px;
    }
    #theme-medium .medium-load-more { margin: 28px 0 12px; text-align: center; color: var(--muted); font-size: 14px; }
    #theme-medium .medium-load-more button { min-height: 44px; padding: 8px 24px; border: 1px solid var(--line); border-radius: 4px; }
    #theme-medium .medium-load-more button:hover { background: var(--wash); }
    #theme-medium .medium-load-more button:disabled { cursor: wait; opacity: .65; }
    #theme-medium .medium-load-more [role='alert'] { margin-bottom: 12px; }
    @media (max-width: 639px) {
      #theme-medium .medium-pagination-pages { display: none; }
      #theme-medium .medium-pagination-indicator { display: flex; }
      #theme-medium .medium-pagination { gap: 12px; }
    }

    /* Optional text covers (MEDIUM_POST_AUTO_COVER); a Notion image always takes priority. */
    #theme-medium .medium-text-cover {
      display: flex; flex-direction: column; width: 100%; height: 100%; padding: 12px 14px; gap: 6px; overflow: hidden;
      background: var(--wash); color: var(--accent); border: 1px solid var(--line); border-radius: inherit; text-align: left;
    }
    #theme-medium .medium-text-cover-tone-1 { color: var(--stamp); }
    #theme-medium .medium-text-cover-tone-2 { color: var(--ink); }
    #theme-medium .medium-text-cover-category { font-size: 13px; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #theme-medium .medium-text-cover-title { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; margin: auto 0; font-size: 16px; font-weight: 700; line-height: 1.35; }
    #theme-medium .medium-text-cover-long .medium-text-cover-title { -webkit-line-clamp: 4; font-size: 14px; line-height: 1.3; }
    #theme-medium .medium-text-cover-summary { display: none; }

    /* Authorship reads as the ingredient line: a capsule filled by how much AI took part. */
    #theme-medium .medium-writing-label { position: relative; display: inline-flex; flex-shrink: 0; line-height: 1.6; vertical-align: middle; }
    #theme-medium .medium-writing-badge {
      --dose: 33%;
      position: relative; display: inline-flex; align-items: center; gap: 7px; padding: 0;
      background: none; border: 0; color: var(--stamp); font: inherit; font-size: 14px; font-weight: 500; line-height: 1.6; white-space: nowrap; cursor: pointer;
      user-select: none; -webkit-touch-callout: none; touch-action: manipulation;
    }
    #theme-medium .medium-writing-badge:hover { color: var(--stamp); text-decoration: underline; text-underline-offset: .25em; }
    #theme-medium .medium-writing-badge::before { content: ''; position: absolute; inset: -10px -6px; }
    #theme-medium .medium-writing-badge.ai-assisted { --dose: 66%; }
    #theme-medium .medium-writing-badge.ai-generated { --dose: 100%; }
    #theme-medium .medium-capsule { flex: 0 0 auto; width: 28px; height: 13px; border: 1.5px solid currentColor; border-radius: 8px; background: linear-gradient(90deg, currentColor var(--dose), transparent var(--dose)); }
    #theme-medium .medium-writing-tooltip {
      position: absolute; z-index: 60; padding: 8px 12px;
      border: 1px solid var(--line); border-radius: 4px;
      background: var(--paper); color: var(--ink); box-shadow: 0 4px 16px #00000012;
      font-family: 'Noto Sans SC', sans-serif; font-size: 14px; font-weight: 400;
      line-height: 1.7; letter-spacing: normal; text-align: left; white-space: normal;
    }

    /* Article typography; wide blocks get space without stretching every paragraph. */
    #theme-medium .medium-article-header { max-width: var(--reading-width); margin: 0 auto; padding: 36px 0 26px; }
    #theme-medium .medium-back-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--accent); font-size: 15px; }
    #theme-medium .medium-article-header h1 { margin: 10px 0 20px; font-size: clamp(28px, 4.6vw, 42px); font-weight: 700; line-height: 1.32; overflow-wrap: anywhere; text-wrap: balance; }
    #theme-medium .medium-article-rx { display: flex; flex-wrap: wrap; gap: 0 28px; padding: 8px 0; border-block: 2px solid var(--accent); }
    #theme-medium .medium-article-rx > div { padding: 5px 0; }
    #theme-medium .medium-article-rx dt { font-size: 13px; color: var(--muted); }
    #theme-medium .medium-article-rx dd { font-size: 15px; font-weight: 500; font-variant-numeric: tabular-nums; }
    #theme-medium .medium-article-rx a { color: var(--accent); }
    #theme-medium #article-wrapper { width: 100%; min-width: 0; }
    #theme-medium .medium-ai-summary { max-width: var(--reading-width); margin: 0 auto 28px; padding: 6px 18px 16px; background: var(--wash); border-radius: 4px; }
    #theme-medium .medium-ai-summary-toggle { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; min-height: 44px; padding: 0; border: 0; background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
    #theme-medium .medium-ai-summary-title { font-size: 15px; font-weight: 700; }
    #theme-medium .medium-ai-summary-action { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--accent); }
    #theme-medium .medium-ai-summary-toggle[aria-expanded='true'] svg { transform: rotate(180deg); }
    #theme-medium .medium-ai-summary-content p { margin: 0; font-size: 15px; line-height: 1.85; white-space: pre-line; overflow-wrap: anywhere; }
    #theme-medium .medium-ai-summary-content.is-clamped p { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    #theme-medium #notion-article { width: 100%; max-width: var(--reading-width); min-width: 0; margin-inline: auto; overflow-x: visible; }
    #theme-medium #article-wrapper .notion { font-size: 18px; font-weight: 400; line-height: 1.85; color: var(--ink); }
    #theme-medium #article-wrapper .notion-page-content-inner { width: 100%; min-width: 0; }
    #theme-medium #article-wrapper :is(.notion-page, .notion-page-content-inner) > :not(.notion-viewport) { max-width: 100%; min-width: 0; margin-left: auto !important; margin-right: auto !important; }
    #theme-medium #article-wrapper :is(.notion-page, .notion-page-content-inner) > :is(.notion-code, .notion-code-container, .collapse-wrapper, .notion-collection, .notion-simple-table, .notion-simple-table-wrapper, .notion-asset-wrapper, .notion-row) { max-width: 100%; }
    #theme-medium #article-wrapper .notion-text { line-height: 1.85; margin-top: .4em !important; margin-bottom: .8em !important; }
    #theme-medium #article-wrapper .notion-h { line-height: 1.45; margin-top: 1.8em; margin-bottom: .55em; font-weight: 700; }
    #theme-medium #article-wrapper .notion-h-title { line-height: inherit; }
    #theme-medium #article-wrapper .notion-h1 { font-size: 1.5em; }
    #theme-medium #article-wrapper .notion-h2 { font-size: 1.28em; }
    #theme-medium #article-wrapper .notion-h3 { font-size: 1.1em; }
    #theme-medium #article-wrapper .notion-header-anchor { top: -32px; scroll-margin-top: 32px; }
    #theme-medium #article-wrapper .notion-list { line-height: 1.85; }
    #theme-medium #article-wrapper .notion-quote { line-height: 1.85; margin-top: 1em; margin-bottom: 1em; }
    #theme-medium #article-wrapper .notion-callout { border-radius: 4px; padding: 16px 20px; margin-top: 1em; margin-bottom: 1em; }
    #theme-medium #article-wrapper .notion-callout-text .notion-text { margin: 0 !important; }
    #theme-medium #article-wrapper .notion-code { font-size: 14px; line-height: 1.75; max-width: 100%; overscroll-behavior-x: contain; }
    #theme-medium #article-wrapper .notion-simple-table-wrapper { width: 100%; overflow-x: auto; overscroll-behavior-x: contain; }
    #theme-medium #article-wrapper .notion-collection { min-width: 0; width: 100%; }
    #theme-medium #article-wrapper :is(.notion-table, .notion-table-view, .notion-board) { max-width: 100%; overflow-x: auto; overscroll-behavior-x: contain; }
    #theme-medium #article-wrapper :is(.notion-page, .notion-page-content-inner, .notion-row, .notion-column, .notion-callout-text, .notion-toggle) { min-width: 0; max-width: 100%; }
    #theme-medium #article-wrapper .notion-asset-wrapper { min-width: 0; max-width: 100%; margin-top: 1.5em; margin-bottom: 1.5em; }
    #theme-medium #article-wrapper .notion-asset-wrapper > div { max-width: 100%; min-width: 0; }
    #theme-medium #article-wrapper .notion-asset-wrapper :is(img:not(.medium-zoom-image--opened), video, iframe) { max-width: 100%; }
    #theme-medium #article-wrapper .notion-bookmark { max-width: 100%; min-width: 0; }
    #theme-medium #article-wrapper .notion-bookmark > div { min-width: 0; }
    #theme-medium #article-wrapper .notion-bookmark-link { max-width: 100%; }
    #theme-medium #article-wrapper .notion-bookmark-link-icon { flex: 0 0 16px; width: 16px; height: 16px; margin-right: 6px; }
    #theme-medium #article-wrapper .notion-bookmark-image { flex: 0 0 25%; }
    #theme-medium.medium-full-width #notion-article { max-width: 100%; }
    #theme-medium #article-wrapper .notion-asset-caption { font-size: 14px; line-height: 1.7; color: var(--muted); margin-top: 10px; }
    #theme-medium #article-wrapper .notion-bookmark { border: 1px solid var(--line); border-radius: 4px; }
    #theme-medium.medium-full-width #article-wrapper :is(.notion-page, .notion-page-content-inner) > :not(.notion-viewport) { max-width: 100%; }
    /* Notion's default blues and purples give way to the page's own two inks. */
    #theme-medium #article-wrapper .notion-link { color: var(--accent); }
    #theme-medium #article-wrapper .notion-quote { padding: 2px 0 2px 18px; border: 0 !important; border-left: 4px solid var(--stamp) !important; border-radius: 0; background: none !important; color: var(--ink) !important; font-weight: 500; }
    #theme-medium #article-wrapper .notion-callout { border: 0 !important; border-radius: 4px; background: var(--wash) !important; color: var(--ink) !important; }
    #theme-medium #article-wrapper .notion-callout :is(.notion-callout-text, .notion-text) { color: inherit !important; }

    #theme-medium .medium-article-end { max-width: var(--reading-width); margin: 56px auto 0; }
    /* Optional children can all render nothing; an empty footer needs no card or spacing. */
    #theme-medium .medium-article-end:empty { display: none; }
    #theme-medium .medium-article-tags { display: flex; flex-wrap: wrap; gap: 0 18px; margin-bottom: 12px; }
    #theme-medium .medium-article-tags .medium-tag-link::before { content: '#'; margin-right: 2px; opacity: .6; }
    #theme-medium .medium-article-around { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-block: 2px solid var(--accent); margin-bottom: 44px; }
    #theme-medium .medium-article-around > div { padding: 18px 20px 18px 0; }
    #theme-medium .medium-article-around > div + div { border-left: 1px solid var(--line); }
    #theme-medium .medium-article-around a { display: flex; flex-direction: column; gap: 4px; }
    #theme-medium .medium-article-around a > span { font-size: 14px; color: var(--muted); }
    #theme-medium .medium-article-around .medium-writing-label { margin-top: 8px; }
    #theme-medium .medium-article-around strong { font-weight: 700; line-height: 1.55; overflow-wrap: anywhere; }
    #theme-medium .medium-article-around .medium-next-article { grid-column: 2; padding: 18px 0 18px 20px; text-align: right; }

    /* Comments use the page's ink; the provider's name is not a heading. */
    #theme-medium #comment > div > ul { justify-content: flex-start; margin: 0; padding: 0 0 18px; list-style: none; }
    #theme-medium #comment > div > ul > li { font-family: inherit; font-size: 20px; font-weight: 700; border: 0; color: var(--ink) !important; animation: none; }
    #theme-medium #comment .el-button--primary { background: var(--accent); border-color: var(--accent); color: var(--paper); }
    #theme-medium #comment .tk-footer a, #theme-medium #comment .tk-content a { color: var(--accent); }

    /* Archive */
    #theme-medium .medium-archive-chart { display: flex; align-items: flex-end; gap: clamp(4px, 1vw, 14px); height: 190px; margin: 0 0 56px; border-bottom: 2px solid var(--accent); }
    #theme-medium .medium-archive-chart > * { position: relative; flex: 1; min-width: 0; height: 100%; padding-top: 26px; display: flex; flex-direction: column; justify-content: flex-end; text-align: center; font-size: 14px; }
    #theme-medium .medium-archive-chart b { position: relative; font-weight: 500; }
    #theme-medium .medium-archive-chart i { display: block; flex: 0 1 auto; min-height: 0; background: var(--accent); transition: background-color 150ms; }
    #theme-medium .medium-archive-chart a:is(:hover, :focus-visible) i { background: var(--stamp); }
    #theme-medium .medium-archive-chart span:last-child { position: absolute; top: 100%; left: 0; right: 0; padding-top: 6px; font-family: var(--print); font-size: 13px; color: var(--muted); }
    #theme-medium .medium-archive-group { display: grid; grid-template-columns: 150px minmax(0, 1fr); padding: 18px 0 36px; border-top: 2px solid var(--accent); scroll-margin-top: 12px; }
    #theme-medium .medium-archive-year { margin: 0; font-family: var(--print); font-size: 40px; font-weight: 400; line-height: 1.1; color: var(--accent); }
    #theme-medium .medium-archive-list { margin: 0; padding: 0; list-style: none; }
    #theme-medium .medium-archive-row { display: grid; grid-template-columns: 58px minmax(0, 1fr) auto; gap: 4px 14px; align-items: baseline; padding: 10px 0; border-bottom: 1px solid var(--line); }
    #theme-medium .medium-archive-date { font-family: var(--print); font-size: 15px; color: var(--muted); }
    #theme-medium .medium-archive-link { font-weight: 500; line-height: 1.6; overflow-wrap: anywhere; }

    /* Tags and categories */
    #theme-medium .medium-taxonomy { padding-top: 30px; }
    #theme-medium .medium-taxonomy h2 { margin: 0; font-size: 20px; font-weight: 700; }
    #theme-medium .medium-taxonomy-page { padding-top: 14px; }
    #theme-medium .medium-tag-cloud { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 26px; padding: 6px 0; }
    #theme-medium :is(.medium-tag-link, .medium-category-link) { display: inline-block; padding: 9px 0; color: var(--accent); font-weight: 500; line-height: 1.5; }
    #theme-medium :is(.medium-tag-link, .medium-category-link).is-selected { color: var(--ink); box-shadow: inset 0 -3px var(--stamp); }
    #theme-medium .medium-tag-rest summary { display: list-item; padding: 10px 0; cursor: pointer; color: var(--muted); }
    #theme-medium .medium-tag-rest .medium-tag-link { font-weight: 400; }

    #theme-medium .medium-not-found { max-width: 620px; padding: 64px 0; }
    #theme-medium .medium-not-found-code { font-family: var(--print); font-size: clamp(88px, 22vw, 160px); line-height: 1; color: var(--accent); }
    #theme-medium .medium-not-found h1 { margin: 20px 0 10px; font-size: 28px; font-weight: 700; }
    #theme-medium .medium-not-found-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }

    /* Motion is limited to deliberate interaction and navigation. */
    #theme-medium .medium-route-content { animation: medium-page-enter 360ms cubic-bezier(.2,.7,.2,1) both; }
    #theme-medium .medium-route-content[hidden] { display: none; }
    #theme-medium .medium-route-loading { max-width: var(--reading-width); min-height: 65vh; margin: 0 auto; padding: 32px 0; }
    #theme-medium .medium-route-loading h1 { margin: 0 0 18px; font-size: clamp(24px, 4vw, 34px); font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; outline: none; }
    #theme-medium .medium-route-loading p { color: var(--muted); font-size: 14px; }
    #theme-medium .medium-route-skeleton { display: grid; gap: 22px; margin-top: 40px; }
    #theme-medium .medium-route-skeleton span { height: 18px; border-radius: 4px; background: var(--wash); }
    #theme-medium .medium-route-skeleton span:last-child { width: 65%; }
    #theme-medium:has(.medium-route-loading) :is(.medium-desktop-toc, .medium-mobile-toc) { visibility: hidden; }
    #theme-medium .medium-route-progress { position: fixed; inset: 0 0 auto; height: 2px; z-index: 100; pointer-events: none; overflow: hidden; }
    #theme-medium .medium-route-progress::after { content: ''; display: block; width: 100%; height: 100%; background: var(--stamp); transform-origin: left; animation: medium-route-progress 8s cubic-bezier(.1,.8,.1,1) both; }
    #theme-medium :is(.medium-post h2 a, .medium-back-link, .notion-link) { background-image: linear-gradient(var(--accent), var(--accent)); background-position: 0 100%; background-size: 0% 1px; background-repeat: no-repeat; transition: background-size 240ms ease, color 180ms ease; box-decoration-break: clone; }
    #theme-medium :is(.medium-post h2 a, .medium-back-link, .notion-link):is(:hover, :focus-visible) { background-size: 100% 1px; text-decoration: none; }
    #theme-medium :is(.notion-bookmark, .medium-article-around a, .medium-toc-toggle) { transition: transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease, background-color 200ms ease; }
    #theme-medium :is(.notion-bookmark, .medium-article-around a, .medium-toc-toggle):active { border-color: var(--accent); }
    #theme-medium .medium-post-cover img { transition: transform 420ms cubic-bezier(.2,.7,.2,1); }
    #theme-medium .medium-theme-toggle i { transition: transform 300ms ease; }
    #theme-medium .medium-theme-toggle:hover i { transform: rotate(-18deg); }
    #theme-medium :is(.medium-submenu:not([hidden]), .medium-toc-panel) { animation: medium-page-enter 180ms ease-out both; }
    @media (hover: hover) {
      #theme-medium .notion-bookmark:hover { border-color: var(--accent); box-shadow: 0 5px 16px #00000009; }
      #theme-medium .medium-post-cover:hover img { transform: scale(1.035); }
    }
    @keyframes medium-page-enter { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes medium-route-progress { from { transform: scaleX(.08); } to { transform: scaleX(.9); } }

    /* Directory and small-screen controls. */
    #theme-medium .medium-catalog { font-size: 14px; color: var(--muted); }
    #theme-medium .medium-catalog-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
    #theme-medium .medium-catalog-heading > span { font-weight: 700; color: var(--ink); }
    #theme-medium .medium-catalog-heading button { min-height: 36px; font-size: 13px; }
    #theme-medium .medium-catalog nav { max-height: calc(100dvh - 180px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
    #theme-medium .medium-catalog ol { margin: 0; padding: 0; list-style: none; }
    #theme-medium .medium-catalog li { margin: 0; }
    #theme-medium .medium-catalog a { display: block; padding: 7px 0; border-left: 1px solid var(--line); line-height: 1.6; overflow-wrap: anywhere; }
    #theme-medium .medium-catalog a[aria-current] { color: var(--ink); font-weight: 700; box-shadow: inset 3px 0 var(--stamp); }
    #theme-medium .medium-mobile-toc { position: fixed; bottom: calc(20px + env(safe-area-inset-bottom)); right: 20px; z-index: 45; }
    #theme-medium .medium-toc-toggle { display: flex; align-items: center; gap: 9px; min-height: 44px; padding: 0 16px; background: var(--field); color: #fff; border-radius: 4px; font-size: 14px; font-weight: 500; box-shadow: 0 0 0 1px #ffffff40, 0 4px 14px #0c173833; }
    #theme-medium .medium-toc-toggle:hover { color: #fff; }
    #theme-medium .medium-toc-panel { position: absolute; right: 0; bottom: 56px; width: min(330px, calc(100vw - 40px)); padding: 16px 20px 20px; border-radius: 4px; background: var(--paper); box-shadow: 0 0 0 1px var(--line), 0 10px 40px #0c173833; }
    #theme-medium .medium-toc-panel nav { max-height: min(55dvh, 440px); }
    #theme-medium .medium-to-top { position: fixed; bottom: calc(20px + env(safe-area-inset-bottom)); left: 20px; z-index: 30; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 4px; background: var(--paper); color: var(--accent); box-shadow: 0 0 0 1px var(--line), 0 4px 14px #0c17381f; font-size: 13px; }
    #theme-medium:has(.medium-intro-stage.is-playing) .medium-to-top { display: none; }
    /* Someone writing a comment needs the corners of the screen. */
    #theme-medium:has(#comment :is(input, textarea):focus) :is(.medium-to-top, .medium-mobile-toc) { display: none; }

    #theme-medium .medium-footer { max-width: 960px; margin: 0 auto; padding: 26px 0 100px; border-top: 1px solid var(--line); color: var(--muted); font-size: 14px; }
    #theme-medium .medium-footer-main { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    #theme-medium .medium-footer-main > div { font-size: 18px; color: var(--muted); }
    #theme-medium .medium-footer-main > div :is(a, i):hover { color: var(--accent); }
    #theme-medium .medium-footer-note { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 13px; margin-top: 8px; }

    /* The directory sits beside the text as soon as both fit. */
    @media (min-width: 1200px) {
      #theme-medium.medium-reading:not(.medium-full-width):has(.medium-desktop-toc) #container-inner { max-width: 730px; margin-left: calc(50% - 480px); }
      #theme-medium .medium-desktop-toc { display: block; }
      #theme-medium:not(.medium-full-width) .medium-mobile-toc { display: none; }
    }
    @media (max-width: 1000px) {
      #theme-medium .medium-footer { margin-inline: 20px; }
    }
    @media (max-width: 767px) {
      #theme-medium .medium-nav-inner { min-height: 64px; gap: 4px; }
      #theme-medium .logo { font-size: 20px; }
      #theme-medium .medium-menu-toggle { display: grid; }
      #theme-medium #medium-navigation { display: none; position: absolute; top: 64px; left: 0; right: 0; padding: 4px 20px 18px; background: var(--field); box-shadow: 0 14px 24px #0c173833; }
      #theme-medium #medium-navigation.is-open { display: block; }
      #theme-medium #medium-navigation > ul { flex-direction: column; align-items: stretch; }
      #theme-medium .medium-nav-item { font-size: 16px; }
      #theme-medium .medium-nav-item > :is(a, button) { min-height: 48px; width: 100%; }
      #theme-medium .medium-submenu { position: static; margin: 4px 0 8px; box-shadow: none; }
      #theme-medium .medium-masthead { margin-top: 12px; padding-bottom: 30px; }
      #theme-medium .medium-bag-body { flex-wrap: wrap; justify-content: flex-end; gap: 18px; }
      #theme-medium .medium-bag-form { flex: 1 1 100%; }
      #theme-medium :is(.medium-avatar, .medium-avatar-monogram) { width: 92px; height: 92px; }
      #theme-medium :is(.medium-post, .medium-post-with-cover) { grid-template-columns: minmax(0, 1fr); padding: 22px 0; }
      #theme-medium .medium-post-with-cover { grid-template-columns: minmax(0, 1fr) 92px; gap: 0 16px; }
      #theme-medium .medium-post-date { grid-column: 1 / -1; display: flex; align-items: baseline; gap: 8px; margin-bottom: 5px; }
      #theme-medium .medium-post-date b { font-size: 21px; }
      #theme-medium .medium-post h2 { font-size: 20px; }
      #theme-medium .medium-post-cover { width: 92px; aspect-ratio: 1; margin-top: 4px; }
      #theme-medium .medium-text-cover { padding: 9px; }
      #theme-medium .medium-text-cover-category { display: none; }
      #theme-medium .medium-text-cover-title { font-size: 13px; -webkit-line-clamp: 4; }
      #theme-medium .medium-article-header { padding: 16px 0 22px; }
      #theme-medium .medium-article-rx { gap: 0 24px; }
      #theme-medium #article-wrapper .notion { font-size: 17px; }
      #theme-medium #article-wrapper .notion-code { font-size: 13px; }
      #theme-medium #article-wrapper .notion-callout { padding: 14px; }
      #theme-medium .medium-archive-chart { height: 150px; }
      #theme-medium .medium-archive-group { grid-template-columns: minmax(0, 1fr); gap: 8px; }
      #theme-medium .medium-archive-year { font-size: 32px; }
      #theme-medium .medium-archive-row { grid-template-columns: 52px minmax(0, 1fr); }
      #theme-medium .medium-archive-row .medium-writing-label { grid-column: 2; justify-self: start; }
    }
    @media (prefers-reduced-motion: reduce) {
      #theme-medium *, #theme-medium *::before, #theme-medium *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
    }
    @media print {
      #theme-medium .medium-writing-tooltip { display: none; }
      #theme-medium :is(.medium-nav, .medium-desktop-toc, .medium-mobile-toc, .medium-to-top, .medium-footer, .medium-article-end) { display: none; }
      #theme-medium { --paper: white; --ink: black; }
      #theme-medium.medium-reading #container-inner { max-width: none; margin: 0; }
      body:has(#theme-medium) #canvasRibbon { display: none; }
    }
  `}</style>
)

export { Style }
