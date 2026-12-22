import { useEffect, useState } from 'react'
import { siteConfig } from '@/lib/config'
import { formatSeconds, readRecords } from '../lib/gameRecords'
import RewardPlayground from './RewardPlayground'

const ART = '/images/new-game/hifumi-soujirou.webp'
const ICON = '/images/new-game/hifumi-icon.webp'
const LOGO = '/images/new-game/logo-official.png'
const SOUJIROU = '/images/new-game/soujirou-closeup.webp'
const OFFICIAL_CHARACTERS = 'https://newgame-anime.com/character/'

export function prepareArtwork() {
  return Promise.all(
    [ART, LOGO, SOUJIROU].map(
      src =>
        new Promise(resolve => {
          const art = new Image()
          const finish = () => {
            clearTimeout(timer)
            art.onload = art.onerror = null
            resolve()
          }
          const timer = setTimeout(finish, 4000)
          art.onload = art.onerror = finish
          art.src = src
          if (art.complete) finish()
        })
    )
  )
}

function Wordmark() {
  return <span className='ng-wordmark' role='img' aria-label='NEW GAME!!' />
}

export function NewGameHero() {
  const [records, setRecords] = useState(null)
  useEffect(() => setRecords(readRecords()), [])

  return (
    <section className='ng-hero' aria-label='NEW GAME! 隐藏主题已解锁'>
      <div className='ng-hero-geometry' aria-hidden='true'>
        <svg className='ng-floating-pad' viewBox='0 0 120 80' fill='none'>
          <path
            d='M29 18h62c13 0 23 38 18 48-5 11-20-2-27-11H38c-7 9-22 22-27 11C6 56 16 18 29 18Z'
            fill='#a48bd5'
            stroke='white'
            strokeWidth='4'
          />
          <path d='M34 30v20m-10-10h20' stroke='white' strokeWidth='7' />
          <circle cx='86' cy='33' r='5' fill='#fff4a2' />
          <circle cx='97' cy='45' r='5' fill='#f78eac' />
          <path d='M54 20v-7c0-10 17-3 17-12' stroke='white' strokeWidth='3' />
        </svg>
        <span className='ng-floating-star'>✦</span>
      </div>
      <div className='ng-hero-copy'>
        <p className='ng-section-label'>
          SECRET SAVE <span>BONUS UNLOCKED</span>
        </p>
        <h2>
          <Wordmark />
        </h2>
        <p className='ng-small-jp'>今日も一日、おつかれさま！</p>
        <div className='ng-hero-message'>
          <span className='ng-message-index'>＋</span>
          <p>
            好吧，被你发现了。
            <br />
            这是我的另一面。
          </p>
        </div>
        <p className='ng-hero-description'>
          头像里的小刺猬，就是我。
          <br />
          游戏、动画，还有我的日常，都在这里。
        </p>
        {(records?.night.seconds > 0 || records?.rush.score > 0) && (
          <dl className='ng-save-data' aria-label='最好成绩'>
            {records.night.seconds > 0 && (
              <div>
                <dt>刺猬夜行 · 最好成绩</dt>
                <dd>{formatSeconds(records.night.seconds)}</dd>
              </div>
            )}
            {records.rush.score > 0 && (
              <div>
                <dt>刺猬跑道 · 最好成绩</dt>
                <dd>{records.rush.score} 分</dd>
              </div>
            )}
          </dl>
        )}
        <span className='ng-clear-chip'>
          HIDDEN THEME <b>UNLOCKED!</b>
        </span>
      </div>
      <div className='ng-character-panel'>
        <div className='ng-character-scene'>
          <a
            className='ng-hero-art'
            href={OFFICIAL_CHARACTERS}
            target='_blank'
            rel='noopener noreferrer'
            aria-label='ひふみ立绘：官网角色介绍（新标签页）'
          />
          <svg
            className='ng-detail-connector'
            viewBox='0 0 386 420'
            aria-hidden='true'
          >
            <path
              className='ng-detail-link-wide'
              d='M 162 178 L 132 208 L 58 250'
            />
            <path
              className='ng-detail-link-mobile'
              d='M 162 178 L 108 220 L -34 290'
            />
            <rect x='161' y='157' width='47' height='41' rx='3' />
          </svg>
          <figure className='ng-soujirou-closeup'>
            <div
              className='ng-soujirou-face'
              role='img'
              aria-label='手中宗次郎的侧脸放大：ご機嫌ななめ，一脸不领情'
            />
          </figure>
        </div>
        <p className='ng-character-name'>
          <span>HIFUMI & SOUJIROU</span>ひふみ と 宗次郎
        </p>
        <span className='ng-character-number' aria-hidden='true'>
          ✦
        </span>
      </div>
      <span className='ng-hero-sticker' aria-hidden='true'>
        好きなものを、
        <br />
        好きなだけ。
      </span>
      <div className='ng-hero-footer'>
        <span>
          NEW GAME! <b>×</b> {siteConfig('AUTHOR')}
        </span>
        <span>ひふみ と 宗次郎</span>
      </div>
    </section>
  )
}

export default function NewGameTheme({
  active,
  opening,
  onCovered,
  onOpeningEnd
}) {
  return (
    <>
      {active && (
        <>
          <RewardPlayground />
          <aside
            className='ng-character-card'
            aria-label='NEW GAME! 主题角色卡'
          >
            <a
              className='ng-card-art'
              href={OFFICIAL_CHARACTERS}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='ひふみ头像：官网角色介绍（新标签页）'
            />
            <span>CHARACTER / 04</span>
            <strong>
              <a
                className='ng-character-link'
                href={OFFICIAL_CHARACTERS}
                target='_blank'
                rel='noopener noreferrer'
              >
                滝本ひふみ
              </a>
            </strong>
            <small>ひふみ と 宗次郎</small>
            <a
              className='ng-official-site-link'
              href='https://newgame-anime.com/'
              target='_blank'
              rel='noreferrer'
            >
              NEW GAME!!
              <br />
              OFFICIAL SITE ↗
            </a>
          </aside>
          <div className='ng-edge-mark' aria-hidden='true'>
            NEW GAME!! ＋ ANOTHER SIDE ＋ {siteConfig('AUTHOR')}
          </div>
        </>
      )}
      {opening && (
        <div
          className='ng-unlock-opening'
          data-stage={opening}
          role='status'
          onAnimationEnd={event => {
            if (event.target !== event.currentTarget) return
            if (opening === 'cover') onCovered()
            else onOpeningEnd()
          }}
        >
          <div>
            <span>EXTRA STAGE / UNLOCKED</span>
            <Wordmark />
            <p className='ng-unlock-desktop-hint'>
              隐藏主题已解锁 · 在页面空白处右键切换
            </p>
            <p className='ng-unlock-touch-hint'>
              隐藏主题已解锁 · 点左下角「主题」随时切换
            </p>
          </div>
        </div>
      )}
      <style jsx global>{`
        .ng-unlock-touch-hint {
          display: none;
        }
        @media (max-width: 768px), (hover: none), (pointer: coarse) {
          .ng-unlock-desktop-hint {
            display: none;
          }
          .ng-unlock-touch-hint {
            display: block;
          }
        }
        body:has(#theme-medium.medium-newgame) {
          background: #b9a9e7;
        }
        #theme-medium.medium-newgame {
          --paper: #fffaff;
          /* Keep 780px for text inside the existing 30px card padding. */
          --reading-width: 840px;
          --ink: #49415c;
          --muted: #81718c;
          --line: #e9d9ee;
          --accent: #ad4e95;
          --wash: #f5eafb;
          background:
            radial-gradient(circle, #ffffff6b 1.5px, transparent 1.7px) 0 0 /
              19px 19px,
            linear-gradient(
              145deg,
              #aa9be2 0%,
              #e7a8d2 42%,
              #bea7ed 72%,
              #96d8d8 100%
            );
        }
        #theme-medium.medium-newgame .medium-nav {
          isolation: isolate;
          background:
            radial-gradient(ellipse at 12% 0, #b780c655, transparent 48%),
            linear-gradient(115deg, #48335f, #76528d 58%, #584576);
          border: 0;
          box-shadow:
            0 5px 0 #ffffff65,
            0 12px 30px #60437526;
        }
        #theme-medium.medium-newgame .medium-nav::before {
          content: '';
          position: absolute;
          z-index: -1;
          inset: 0;
          pointer-events: none;
          background:
            radial-gradient(circle, #ffffff16 1px, transparent 1.5px) 0 0 / 8px
              8px,
            repeating-linear-gradient(
              -50deg,
              transparent 0 160px,
              #ffffff06 160px 190px,
              transparent 190px 280px
            );
        }
        #theme-medium.medium-newgame .medium-nav::after {
          content: '';
          position: absolute;
          inset: auto 0 0;
          height: 3px;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            #f3acd3,
            #fff1ac,
            #a8ebdf,
            #c3aff4,
            #f3acd3
          );
          background-size: 200% 100%;
          animation: ng-nav-spectrum 12s linear infinite;
        }
        #theme-medium.medium-newgame .medium-nav-inner {
          min-height: 92px;
          border-bottom: 0;
        }
        #theme-medium.medium-newgame .medium-nav .logo {
          position: relative;
          display: inline-block;
          padding: 0 0 0 39px;
          border: 0;
          border-radius: 0;
          background: none;
          color: white;
          font:
            700 24px 'Noto Sans SC',
            sans-serif;
          box-shadow: none;
          transform: none;
          letter-spacing: 0.035em;
          text-shadow: 2px 2px 0 #32234466;
        }
        #theme-medium.medium-newgame .medium-nav .logo::before {
          content: '✦';
          position: absolute;
          left: 0;
          top: 5px;
          color: #fff0ae;
          font: 32px/1 sans-serif;
          filter: drop-shadow(0 0 9px #ffe6a755);
          transition: transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        #theme-medium.medium-newgame .medium-nav .logo::after {
          content: 'PLAYER 01 / EXTRA WORLD';
          display: block;
          margin-top: 5px;
          color: #e9d5f2;
          font: 12px/1.3 monospace;
          letter-spacing: 0.15em;
          text-shadow: none;
        }
        #theme-medium.medium-newgame
          .medium-nav
          .logo:is(:hover, :focus-visible)::before {
          transform: rotate(180deg) scale(1.2);
        }
        #theme-medium.medium-newgame #medium-navigation > ul {
          gap: 9px;
          padding: 6px;
          border: 1px solid #ffffff29;
          border-radius: 18px;
          background: #34234530;
          box-shadow: inset 0 1px 0 #ffffff14;
        }
        #theme-medium.medium-newgame .medium-nav-item > :is(a, button) {
          position: relative;
          overflow: hidden;
          padding: 10px 16px;
          color: white;
          font-weight: 700;
          border: 1px solid transparent;
          border-radius: 12px;
          letter-spacing: 0.07em;
          transition:
            transform 180ms,
            background-color 180ms,
            box-shadow 180ms;
        }
        #theme-medium.medium-newgame .medium-nav-item > :is(a, button)::after {
          content: '';
          position: absolute;
          inset: -50% -80%;
          pointer-events: none;
          background: linear-gradient(
            110deg,
            transparent 42%,
            #ffffff60 48%,
            transparent 54%
          );
          transform: translateX(-70%);
        }
        #theme-medium.medium-newgame
          .medium-nav-item
          > :is(a, button):is(:hover, :focus-visible, [aria-expanded='true']) {
          color: #fff6bd;
          background-color: #ffffff18;
          border-color: #ffffff54;
          box-shadow:
            0 3px 0 #2f1c4633,
            0 0 18px #f1add321;
          transform: translateY(-2px);
        }
        #theme-medium.medium-newgame
          .medium-nav-item
          > :is(a, button):is(:hover, :focus-visible)::after {
          animation: ng-nav-glint 650ms ease-out;
        }
        #theme-medium.medium-newgame .medium-nav-item.is-current > a {
          background: #fff2bb;
          color: #50395f;
          border-color: #fff9df;
          box-shadow:
            0 3px 0 #c895ae,
            0 0 17px #fff1a72b;
        }
        #theme-medium.medium-newgame
          .medium-nav-item
          > :is(a, button):focus-visible {
          outline: 2px solid #a8ebdf;
          outline-offset: 4px;
        }
        #theme-medium.medium-newgame .medium-nav-item button i {
          transition: transform 180ms;
        }
        #theme-medium.medium-newgame
          .medium-nav-item
          button[aria-expanded='true']
          i {
          transform: rotate(180deg);
        }
        @keyframes ng-nav-glint {
          to {
            transform: translateX(70%);
          }
        }
        @keyframes ng-nav-spectrum {
          to {
            background-position: 200% 0;
          }
        }
        #theme-medium.medium-newgame .medium-theme-toggle {
          display: none;
        }
        #theme-medium.medium-newgame .medium-search-button,
        #theme-medium.medium-newgame .medium-menu-toggle {
          color: white;
        }
        #theme-medium.medium-newgame #container-inner {
          background: transparent;
          box-shadow: none;
          padding-bottom: 32px;
        }
        #theme-medium.medium-newgame .medium-home-intro {
          padding-top: 28px;
        }
        #theme-medium.medium-newgame .medium-post {
          position: relative;
          padding: 28px;
          margin-bottom: 22px;
          border: 3px solid #fff;
          border-top: 5px solid #bca3e0;
          border-radius: 18px 5px 18px 5px;
          background: #fffaff;
          box-shadow: 5px 5px 0 #8e72b63b;
          transition:
            transform 160ms,
            box-shadow 160ms;
        }
        #theme-medium.medium-newgame .medium-post:nth-child(3n + 2) {
          border-top-color: #eea0be;
        }
        #theme-medium.medium-newgame .medium-post:nth-child(3n) {
          border-top-color: #c0b1de;
        }
        #theme-medium.medium-newgame .medium-post:hover {
          transform: translateY(-2px);
        }
        #theme-medium.medium-newgame .medium-post h2 {
          color: #545264;
          font-weight: 700;
        }
        #theme-medium.medium-newgame .medium-post-meta {
          color: #bb5579;
        }
        #theme-medium.medium-newgame .medium-post-cover {
          border-radius: 10px;
          border: 3px solid #f1e4f3;
          transform: rotate(2deg);
        }
        #theme-medium.medium-newgame .medium-article-header {
          padding: 29px 27px;
          margin: 30px auto 24px;
          border: 3px solid #fff;
          border-radius: 20px;
          background: #fff4fb;
          box-shadow: 6px 6px 0 #9979bc55;
        }
        #theme-medium.medium-newgame .medium-article-header::before {
          content: 'STORY / NEW GAME!!';
          display: block;
          font:
            700 13px 'Arial Narrow',
            monospace;
          letter-spacing: 0.15em;
          margin-bottom: 18px;
          color: #c2587e;
          padding-bottom: 12px;
          border-bottom: 3px dashed #edb2c6;
        }
        #theme-medium.medium-newgame .medium-article-header h1 {
          color: #555062;
          font-family: 'Noto Sans SC', sans-serif;
          font-weight: 700;
        }
        #theme-medium.medium-newgame .medium-article-meta {
          border: 0;
          padding-bottom: 0;
          margin-bottom: 0;
        }
        #theme-medium.medium-newgame #notion-article {
          background: #fffaff;
          padding: 26px 30px;
          border-radius: 16px;
          box-shadow: 6px 6px 0 #a18ac64d;
        }
        #theme-medium.medium-newgame #article-wrapper .notion {
          color: var(--ink);
        }
        #theme-medium.medium-newgame
          #article-wrapper
          :is(.notion-h1, .notion-h2, .notion-h3) {
          color: #b64e77;
        }
        #theme-medium.medium-newgame #article-wrapper .notion-quote {
          padding: 12px 16px;
          background: #f0f9fb;
          border-left: 4px solid #85cbd5;
          border-radius: 0;
        }
        #theme-medium.medium-newgame .medium-catalog {
          padding: 18px;
          background: #fff;
          border: 5px solid #fff;
          border-top-color: #c9a9de;
          border-radius: 16px;
          box-shadow: none;
        }
        #theme-medium.medium-newgame .medium-article-end {
          padding: 25px 30px;
          margin-top: 28px;
          background: #fffaff;
          border: 1px solid #e9d9ee;
          border-radius: 20px;
          box-shadow: 6px 6px 0 #a18ac64d;
        }
        #theme-medium.medium-newgame .medium-footer {
          padding: 26px;
          border: 0;
          border: 2px solid #fff;
          border-radius: 20px;
          margin-block: 24px;
          background: #fffdfde8;
          box-shadow: none;
        }
        #theme-medium.medium-newgame .medium-footer::before {
          content: 'NEW GAME!! ＋ THANK YOU FOR READING';
          display: block;
          padding-bottom: 18px;
          font:
            700 12px 'Arial Narrow',
            monospace;
          letter-spacing: 0.1em;
          color: #bd5a7c;
        }
        #theme-medium.medium-newgame .medium-submenu {
          margin-top: 10px;
          padding: 8px;
          background: #fffaff;
          border: 2px solid #fff;
          border-radius: 15px;
          box-shadow:
            4px 5px 0 #49325933,
            0 12px 28px #49325926;
        }
        #theme-medium.medium-newgame .medium-submenu a {
          border-radius: 9px;
          color: #624977;
        }
        #theme-medium.medium-newgame
          .medium-submenu
          a:is(:hover, :focus-visible) {
          background: #efe2f7;
          color: #493257;
        }
        #theme-medium.medium-newgame [class*='dark:text-gray-'] {
          color: var(--ink);
        }
        #theme-medium.medium-newgame [class*='dark:bg-'] {
          background-color: var(--paper);
        }
        #theme-medium.medium-newgame .medium-archive {
          padding: 30px 0 8px;
          margin-bottom: 18px;
        }
        #theme-medium.medium-newgame .medium-search-panel {
          margin-top: 30px;
          padding: 24px;
          border: 2px solid white;
          border-radius: 20px;
          background: #fffaff;
          color: #493953;
          box-shadow: 5px 5px 0 #8e72b633;
        }
        .ng-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 486px;
          border: 3px solid #fff;
          border-radius: 26px 7px 26px 7px;
          background: linear-gradient(120deg, #765aa5, #9673b7 48%, #de93c2);
          box-shadow:
            8px 8px 0 #76549b55,
            0 0 0 5px #fff2;
        }
        .ng-hero-geometry {
          position: absolute;
          inset: 0;
          z-index: -1;
          background:
            radial-gradient(circle, #ffffff20 1.5px, transparent 2px) 0 0 / 9px
              9px,
            linear-gradient(
              135deg,
              transparent 60%,
              #ffcae333 60% 68%,
              transparent 68%
            ),
            radial-gradient(ellipse at 80% 80%, #ffc5e744, transparent 60%);
        }
        .ng-hero-copy {
          position: relative;
          z-index: 2;
          width: 60%;
          padding: 26px 30px 62px;
        }
        .ng-section-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 12px;
          margin-bottom: 29px;
          border-bottom: 1px solid #ffffff6b;
          color: #fff3ad;
          font: 700 12px monospace;
          letter-spacing: 0.14em;
        }
        .ng-section-label span {
          font-size: 12px;
          letter-spacing: 0.06em;
        }
        .ng-wordmark {
          display: block;
          width: 330px;
          max-width: 100%;
          aspect-ratio: 300 / 62;
          background: url('${LOGO}') left center / contain no-repeat;
        }
        .ng-small-jp {
          color: #f7d6eb;
          font-size: 12px;
          letter-spacing: 0.22em;
          margin: 17px 0 24px;
        }
        .ng-hero-message {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: white;
          font-weight: 700;
        }
        .ng-hero-message p {
          font-size: 29px;
          letter-spacing: 0.07em;
          line-height: 1.6;
        }
        .ng-message-index {
          color: #fff5a0;
          font-size: 28px;
          line-height: 1.5;
        }
        .ng-hero-description {
          color: #f2dfee;
          font-size: 12px;
          line-height: 1.9;
          margin: 18px 0;
        }
        .ng-clear-chip {
          display: inline-flex;
          gap: 10px;
          padding: 8px 12px;
          border: 1px dashed #fff;
          border-radius: 4px;
          font: 12px monospace;
          background: #fff4;
          color: white;
          letter-spacing: 0.06em;
        }
        .ng-clear-chip b {
          color: #fff3a0;
        }
        .ng-character-panel {
          position: absolute;
          z-index: 1;
          top: 18px;
          right: 2%;
          bottom: 38px;
          width: 39%;
          background: none;
          border: 0;
          border-radius: 0;
          box-shadow: none;
          transform: none;
        }
        .ng-character-panel::before {
          content: none;
        }
        .ng-character-scene {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 100%;
          aspect-ratio: 386 / 420;
          transition: scale 220ms ease;
        }
        .ng-detail-connector {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 2;
          overflow: visible;
          fill: none;
          stroke: #fff1b8;
          stroke-width: 2;
          filter: drop-shadow(0 1px 1px #553566);
          pointer-events: none;
        }
        .ng-detail-link-mobile {
          display: none;
        }
        .ng-hero-art {
          position: absolute;
          z-index: 1;
          inset: 0;
          width: 100%;
          height: 100%;
          background: url('${ART}') center bottom / contain no-repeat;
          transition: filter 220ms ease;
        }
        .ng-character-name {
          position: absolute;
          z-index: 2;
          right: 4px;
          bottom: 4px;
          padding: 9px 16px;
          color: #9162a7;
          background: #fff0fa;
          border: 3px solid #fff;
          border-radius: 12px;
          transform: rotate(-4deg);
          font-size: 15px;
          letter-spacing: 0.08em;
        }
        .ng-character-name span {
          display: block;
          margin-bottom: 4px;
          font: 12px monospace;
          letter-spacing: 0.12em;
        }
        .ng-soujirou-closeup {
          position: absolute;
          z-index: 3;
          left: -28%;
          bottom: 5%;
          width: 44%;
          margin: 0;
          padding: 5px;
          border: 2px solid #785368;
          border-radius: 12px;
          background: #fff;
          box-shadow:
            5px 6px 0 #5535664d,
            0 0 0 3px #fff;
          transition: box-shadow 240ms;
        }
        .ng-soujirou-closeup:hover {
          box-shadow:
            5px 6px 0 #5535664d,
            0 0 0 3px #fff0b3;
        }
        .ng-soujirou-face {
          aspect-ratio: 1;
          border-radius: 7px;
          background: #fff7e5 url('${SOUJIROU}') 74% 32% / 320% no-repeat;
        }
        .ng-character-number {
          position: absolute;
          z-index: 4;
          right: 5%;
          top: 8px;
          color: #fff0a6;
          font: 700 45px/1 sans-serif;
          text-shadow: 3px 3px #9d6eac;
        }
        .ng-hero-footer {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 3;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          min-height: 29px;
          padding: 9px 18px;
          color: #f5daec;
          background: #503d706b;
          font: 12px monospace;
          letter-spacing: 0.08em;
        }
        .ng-hero-footer b {
          color: #83c1cf;
          margin-inline: 5px;
        }
        .ng-hero-footer a {
          color: #f0dcec;
          font:
            12px 'Noto Sans SC',
            sans-serif;
        }
        .ng-hero-sticker {
          position: absolute;
          z-index: 4;
          right: 14px;
          top: 100px;
          padding: 12px 10px;
          background: #fff3a9;
          color: #9b6095;
          border: 3px solid white;
          border-radius: 45% 45% 45% 5px;
          font-size: 12px;
          line-height: 1.6;
          transform: rotate(11deg);
          box-shadow: 3px 3px 0 #77508444;
        }
        .ng-character-card {
          display: none;
          position: fixed;
          z-index: 20;
          top: 210px;
          left: max(16px, calc(50% - 710px));
          width: 150px;
          text-align: center;
          color: white;
        }
        .ng-card-art {
          display: block;
          width: 124px;
          height: 124px;
          margin: 0 auto 16px;
          background: url('${ICON}') center / contain no-repeat;
          transition:
            transform 220ms ease,
            filter 220ms ease;
        }
        .ng-character-card > span {
          display: block;
          padding-top: 14px;
          border-top: 3px dashed #fff9;
          font: 12px monospace;
          letter-spacing: 0.08em;
        }
        .ng-character-card strong {
          display: block;
          margin: 7px 0;
          font-size: 20px;
          letter-spacing: 0.07em;
        }
        .ng-character-card small {
          font-size: 12px;
        }
        .ng-character-link {
          color: inherit;
          text-underline-offset: 0.2em;
        }
        .ng-character-link:hover {
          text-decoration: underline;
        }
        .ng-hero-art,
        .ng-card-art,
        .ng-character-link {
          cursor: pointer;
        }
        @media (hover: hover) and (pointer: fine) {
          .ng-character-scene:has(.ng-hero-art:hover) {
            scale: 1.025;
          }
          .ng-hero-art:hover,
          .ng-card-art:hover {
            filter: brightness(1.08) drop-shadow(0 0 8px #fff0b399);
          }
          .ng-card-art:hover {
            transform: scale(1.05);
          }
        }
        .ng-hero-art:focus-visible,
        .ng-card-art:focus-visible,
        .ng-character-link:focus-visible {
          outline: 2px solid #fff0b3;
          outline-offset: 5px;
        }
        .ng-character-card .ng-official-site-link {
          display: block;
          margin-top: 19px;
          padding: 10px;
          background: #fff3aa;
          border: 3px solid white;
          border-radius: 6px;
          transform: rotate(-4deg);
          color: #90609f;
          font:
            700 12px/1.6 'Arial Narrow',
            monospace;
        }
        .ng-edge-mark {
          position: fixed;
          right: 20px;
          top: 37%;
          z-index: 10;
          pointer-events: none;
          writing-mode: vertical-rl;
          color: #fff;
          font: 12px monospace;
          letter-spacing: 0.2em;
        }
        .ng-unlock-opening {
          position: fixed;
          z-index: 65;
          inset: 0;
          display: grid;
          place-items: center;
          pointer-events: none;
          text-align: center;
          background: repeating-conic-gradient(
            from 15deg at 50% 50%,
            #a681c9 0deg 12deg,
            #d59cc8 12deg 24deg
          );
          background-color: #a681c9;
          /* Animation removal must fall back to an invisible layer. */
          opacity: 0;
          visibility: hidden;
          clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%);
        }
        .ng-unlock-opening[data-stage='cover'] {
          animation: ng-unlock-cover 270ms both;
        }
        .ng-unlock-opening[data-stage='reveal'] {
          animation: ng-unlock-reveal 1530ms both;
        }
        .ng-unlock-opening > div {
          padding: 30px;
          transform: rotate(-4deg);
          color: white;
        }
        .ng-unlock-opening > div > span:first-child {
          display: block;
          padding-bottom: 18px;
          margin-bottom: 24px;
          border-bottom: 4px dashed white;
          font: 700 13px monospace;
          letter-spacing: 0.16em;
        }
        .ng-unlock-opening .ng-wordmark {
          width: min(600px, 76vw);
          margin: auto;
        }
        .ng-unlock-opening p {
          font-size: 13px;
          margin-top: 28px;
        }
        @keyframes ng-unlock-cover {
          from {
            opacity: 1;
            visibility: visible;
            clip-path: polygon(0 45%, 100% 45%, 100% 55%, 0 55%);
          }
          to {
            opacity: 1;
            visibility: visible;
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
          }
        }
        @keyframes ng-unlock-cover-still {
          from,
          to {
            opacity: 1;
            visibility: visible;
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
          }
        }
        @keyframes ng-unlock-reveal-still {
          0%,
          80% {
            opacity: 1;
            visibility: visible;
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
          }
          81%,
          100% {
            opacity: 0;
            visibility: hidden;
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
          }
        }
        @keyframes ng-unlock-reveal {
          0%,
          59% {
            opacity: 1;
            visibility: visible;
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
            transform: none;
          }
          96% {
            opacity: 1;
            visibility: visible;
          }
          /* Hold the hidden endpoint before React removes the overlay. */
          97%,
          100% {
            opacity: 0;
            visibility: hidden;
            clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%);
            transform: translateX(8%);
          }
        }
        /* The unlocked world moves behind opaque content, without a JS loop. */
        #theme-medium.medium-newgame::before {
          content: '';
          position: fixed;
          z-index: -1;
          inset: -80px;
          pointer-events: none;
          background:
            radial-gradient(
              circle at 8% 25%,
              #fff0ad55 0 105px,
              transparent 106px
            ),
            radial-gradient(
              circle at 91% 45%,
              #83dfdf66 0 190px,
              transparent 191px
            ),
            repeating-linear-gradient(
              -35deg,
              transparent 0 180px,
              #fff2 180px 195px,
              transparent 195px 300px
            );
          animation: ng-world-drift 24s ease-in-out infinite alternate;
        }
        #theme-medium.medium-newgame::after {
          content: 'NEW GAME!!';
          position: fixed;
          z-index: -1;
          top: 51vh;
          left: -3vw;
          white-space: nowrap;
          pointer-events: none;
          color: transparent;
          -webkit-text-stroke: 2px #ffffff80;
          font:
            900 17vw/1 'Arial Narrow',
            sans-serif;
          letter-spacing: -0.04em;
          transform: rotate(-13deg);
          animation: ng-world-title 18s ease-in-out infinite alternate;
        }
        .ng-floating-pad {
          position: absolute;
          width: 62px;
          right: 42%;
          top: 64px;
          opacity: 0.35;
          transform: rotate(17deg);
          animation: ng-pad-drift 7s ease-in-out infinite alternate;
        }
        .ng-floating-star {
          position: absolute;
          left: 45%;
          top: 103px;
          color: #fff5a8;
          font-size: 42px;
          text-shadow:
            -290px 235px 0 #fff8,
            28px 206px 0 #ffe594;
          animation: ng-star-turn 12s ease-in-out infinite alternate;
        }
        .ng-character-scene {
          transform-origin: 50% 100%;
          animation: ng-character-float 6s ease-in-out infinite alternate;
        }
        .ng-hero-copy {
          animation: ng-copy-enter 600ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .ng-character-panel {
          animation: ng-character-enter 750ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .ng-character-card::before {
          content: '';
          position: absolute;
          width: 165px;
          height: 165px;
          top: -20px;
          left: -8px;
          border: 3px dashed #ffffffb3;
          border-radius: 50%;
          pointer-events: none;
          animation: ng-ring-spin 40s linear infinite;
        }
        .ng-edge-mark {
          font-size: 17px;
          font-weight: 700;
          letter-spacing: 0.24em;
        }
        #theme-medium.medium-newgame .medium-post {
          cursor: pointer;
          animation: ng-card-enter 480ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        #theme-medium.medium-newgame .medium-post:nth-child(3n + 2) {
          animation-delay: 70ms;
        }
        #theme-medium.medium-newgame .medium-post:nth-child(3n) {
          animation-delay: 140ms;
        }
        #theme-medium.medium-newgame .medium-post:hover {
          transform: translateY(-5px);
          box-shadow: 0 7px 0 #cc537a66;
        }
        #theme-medium.medium-newgame .medium-post-title-link::after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        #theme-medium.medium-newgame
          .medium-post:has(.medium-post-title-link:focus-visible) {
          outline: 3px solid #fff7ae;
          outline-offset: 4px;
        }
        #theme-medium.medium-newgame #container-inner {
          padding-bottom: 12px;
        }
        #theme-medium.medium-newgame .medium-footer {
          padding: 18px 24px;
        }
        #theme-medium.medium-newgame .medium-footer::before {
          padding-bottom: 10px;
          font-size: 12px;
        }
        #theme-medium.medium-newgame .medium-footer-note {
          margin-top: 8px;
        }
        @keyframes ng-world-drift {
          to {
            transform: translate(48px, 32px);
          }
        }
        @keyframes ng-world-title {
          to {
            transform: translateY(-25px) rotate(-9deg);
          }
        }
        @keyframes ng-pad-drift {
          to {
            transform: translate(12px, -16px) rotate(-8deg);
          }
        }
        @keyframes ng-star-turn {
          to {
            transform: rotate(30deg) scale(0.8);
          }
        }
        @keyframes ng-character-float {
          to {
            transform: translateY(-5px) rotate(0.7deg);
          }
        }
        @keyframes ng-ring-spin {
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes ng-copy-enter {
          from {
            opacity: 0;
            transform: translateX(-25px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        @keyframes ng-character-enter {
          from {
            transform: translateX(70px);
          }
          to {
            transform: none;
          }
        }
        @keyframes ng-card-enter {
          from {
            opacity: 0;
            translate: 0 20px;
          }
          to {
            opacity: 1;
            translate: 0 0;
          }
        }
        body:has(#theme-medium.medium-full-width) .ng-character-card {
          display: none;
        }
        @media (min-width: 1480px) {
          .ng-character-card {
            display: block;
          }
        }
        #theme-medium.medium-newgame.medium-reading .medium-footer {
          width: calc(100% - 64px);
          max-width: var(--reading-width);
          margin: 24px auto;
        }
        #theme-medium.medium-newgame.medium-full-width
          :is(.medium-article-header, .medium-article-end) {
          max-width: 100%;
        }
        #theme-medium.medium-newgame.medium-full-width .medium-footer {
          max-width: 1440px;
        }
        #theme-medium.medium-newgame #comment {
          border-radius: 16px;
        }
        #theme-medium.medium-newgame #comment .tk-input .el-textarea__inner {
          border: 1px solid #dcc6e4;
          border-radius: 14px;
          background: #fdf8ff;
          color: #49415c;
        }
        #theme-medium.medium-newgame #comment .el-input__inner {
          border-color: #dcc6e4;
          border-radius: 0 9px 9px 0;
          background: #fffaff;
          color: #49415c;
        }
        #theme-medium.medium-newgame #comment .el-input-group__prepend {
          border-color: #dcc6e4;
          border-radius: 9px 0 0 9px;
          background: #f3e8fa;
          color: #80648e;
        }
        #theme-medium.medium-newgame #comment .el-button {
          border-radius: 9px;
        }
        #theme-medium.medium-newgame #comment .tk-comment {
          padding: 16px;
          border-radius: 14px;
          background: #f8f1fb;
          margin-top: 12px;
        }
        @media (max-width: 767px) {
          #theme-medium.medium-newgame.medium-reading .medium-footer {
            width: calc(100% - 44px);
          }
          #theme-medium.medium-newgame .medium-article-end {
            padding: 20px 14px;
          }
          #theme-medium.medium-newgame .medium-article-header {
            padding-inline: 11px;
          }
        }
        @media (max-width: 950px) {
          .ng-edge-mark {
            display: none;
          }
          .ng-hero-copy {
            padding-inline: 22px;
          }
          .ng-hero-message p {
            font-size: 25px;
          }
          .ng-character-name {
            right: 10px;
            font-size: 18px;
          }
        }
        @media (max-width: 767px) {
          #theme-medium.medium-newgame .medium-nav-inner {
            min-height: 76px;
          }
          #theme-medium.medium-newgame .medium-nav .logo {
            font-size: 20px;
          }
          #theme-medium.medium-newgame #medium-navigation {
            top: 76px;
            padding: 12px 20px 18px;
            background: #fffaff;
            border-radius: 0 0 20px 20px;
          }
          #theme-medium.medium-newgame #medium-navigation > ul {
            background: #f2e7f8;
            border-color: #e3cfed;
          }
          #theme-medium.medium-newgame
            #medium-navigation
            .medium-nav-item
            > :is(a, button) {
            color: #a74e71;
          }
          #theme-medium.medium-newgame
            #medium-navigation
            .medium-nav-item.is-current
            > a {
            color: #50395f;
          }
          #theme-medium.medium-newgame .medium-search-panel {
            padding: 18px 14px;
          }
          .ng-hero {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            min-height: 0;
            border-width: 3px;
            border-radius: 22px 7px 22px 7px;
            padding: 18px 16px 46px;
          }
          .ng-hero-copy {
            display: contents;
          }
          .ng-hero-copy > :is(h2, p, .ng-hero-message) {
            grid-column: 1;
            min-width: 0;
            z-index: 2;
          }
          .ng-hero-copy > h2 {
            grid-row: 2;
            width: min(250px, 86%);
          }
          .ng-hero-copy .ng-wordmark {
            width: 100%;
          }
          .ng-section-label {
            grid-row: 1;
            font-size: 12px;
            padding-bottom: 8px;
            margin-bottom: 10px;
          }
          .ng-section-label span {
            display: none;
          }
          .ng-small-jp {
            grid-row: 3;
            margin: 8px 0 10px;
            font-size: 12px;
            letter-spacing: 0.06em;
          }
          .ng-hero-message {
            grid-row: 4;
            width: 63%;
            min-height: clamp(154px, 42vw, 210px);
            padding-top: 8px;
            gap: 0;
          }
          .ng-hero-message p {
            font-size: clamp(14px, 3.9vw, 18px);
            letter-spacing: 0;
          }
          .ng-message-index {
            display: none;
          }
          .ng-hero-description {
            grid-row: 5;
            max-width: none;
            font-size: 12px;
            margin: 12px 0 0;
          }
          .ng-clear-chip {
            display: none;
          }
          .ng-character-panel {
            grid-area: 3 / 1 / 5 / 2;
            place-self: end;
            position: relative;
            width: 60%;
            max-width: 230px;
            aspect-ratio: 386 / 420;
            margin: -12px -4px 0 0;
            right: auto;
            top: auto;
            bottom: auto;
          }
          .ng-soujirou-closeup {
            width: 49%;
            left: -56%;
            bottom: 4%;
          }
          .ng-detail-link-wide {
            display: none;
          }
          .ng-detail-link-mobile {
            display: block;
          }
          .ng-hero-art {
            inset: 0;
            width: 100%;
            height: 100%;
            background-size: contain;
          }
          .ng-character-name {
            bottom: -4px;
            right: -4px;
            padding: 7px;
            font-size: 12px;
          }
          .ng-character-name span {
            display: none;
          }
          .ng-character-number,
          .ng-hero-sticker {
            display: none;
          }
          .ng-hero-footer {
            font-size: 12px;
            padding-inline: 7px;
          }
          .ng-hero-footer a {
            font-size: 12px;
          }
          .ng-floating-pad,
          .ng-floating-star {
            display: none;
          }
          .ng-wordmark {
            max-width: 100%;
          }
          #theme-medium.medium-newgame .medium-home-intro {
            padding-top: 16px;
          }
          #theme-medium.medium-newgame .medium-post {
            padding: 20px 17px;
          }
          #theme-medium.medium-newgame .medium-article-header {
            padding: 19px 11px;
          }
          #theme-medium.medium-newgame #notion-article {
            padding: 20px 14px;
          }
        }
        /* The bag becomes a save file; lists and pages follow the same window. */
        #theme-medium.medium-newgame {
          --field: #5a4175;
          --bag: #fffaff;
          --bag-print: #92386f;
          --bag-ink: #49415c;
          --stamp: #cf3f78;
        }
        #theme-medium.medium-newgame .medium-intro-stage {
          /* Room for the card's offset shadow inside the clipped stage. */
          margin-inline: 0 -8px;
          background: transparent;
        }
        #theme-medium.medium-newgame .medium-intro-content {
          width: 100%;
          padding: 0 8px 10px 0;
        }
        #theme-medium.medium-newgame .medium-masthead {
          max-width: none;
          margin: 24px 0 0;
          padding: 0 28px 28px;
          clip-path: none;
          border: 3px solid #fff;
          border-radius: 20px 6px 20px 6px;
          background: linear-gradient(110deg, #fffaff, #f8efff 66%, #ffeaf4);
          box-shadow: 6px 6px 0 #76549b55;
        }
        #theme-medium.medium-newgame .medium-masthead::before {
          content: none;
        }
        #theme-medium.medium-newgame .medium-bag-kind {
          margin: 0 -28px;
          padding: 10px 28px;
          border-radius: 16px 3px 0 0;
          background: #68487f;
          color: #fff2bb;
          font-weight: 700;
          letter-spacing: 0.04em;
        }
        #theme-medium.medium-newgame .medium-bag-title {
          margin: 20px 0 18px;
          font-family: 'Noto Sans SC', sans-serif;
          font-size: clamp(32px, 7vw, 56px);
          font-weight: 700;
          text-shadow: 3px 3px 0 #f5cfe5;
        }
        #theme-medium.medium-newgame .medium-bag-form {
          flex-basis: 520px;
          border-block: 3px dashed #d9b5dd;
        }
        #theme-medium.medium-newgame .medium-bag-form > div {
          border-top-color: #e3cfed;
        }
        #theme-medium.medium-newgame .medium-bag-form dt {
          min-width: 5em;
          font-weight: 700;
        }
        #theme-medium.medium-newgame .medium-bag-form a {
          text-decoration-color: #c98fc0;
        }
        #theme-medium.medium-newgame .medium-bag-form a:hover {
          color: #92386f;
        }
        #theme-medium.medium-newgame .medium-portrait-frame {
          border: 3px solid #fff;
          background: linear-gradient(135deg, #f3a9cf, #ba9bdf 55%, #9fdcdc);
          box-shadow:
            0 0 0 3px #68487f,
            5px 6px 0 4px #76549b40;
        }
        #theme-medium.medium-newgame
          .medium-masthead.is-preparing
          .medium-portrait-frame {
          border-style: dashed;
        }
        #theme-medium.medium-newgame .medium-game-return {
          padding: 4px 16px;
          border-radius: 9px;
          background: #5a4175;
          color: #fff;
        }
        #theme-medium.medium-newgame .medium-inline-game > :last-child {
          margin-top: 12px;
        }
        #theme-medium.medium-newgame .medium-topics {
          gap: 8px;
          padding: 20px 0 24px;
        }
        #theme-medium.medium-newgame .medium-topics a {
          min-height: 44px;
          padding: 0 16px;
          border: 2px solid #fff;
          border-radius: 12px;
          background: #fffaffe8;
          color: #5a4175;
          font-weight: 500;
          box-shadow: 0 3px 0 #76549b40;
        }
        #theme-medium.medium-newgame .medium-topics a sup {
          color: inherit;
        }
        #theme-medium.medium-newgame .medium-topics a[aria-current],
        #theme-medium.medium-newgame
          .medium-topics
          a:is(:hover, :focus-visible) {
          background: #68487f;
          color: #fff2bb;
          box-shadow: 0 3px 0 #49325f55;
        }
        #theme-medium.medium-newgame .medium-list-heading {
          padding: 32px 4px 20px;
          color: #3d2b52;
        }
        #theme-medium.medium-newgame .medium-list-heading :is(p, h1 span) {
          color: #4c3863;
        }
        #theme-medium.medium-newgame .medium-post-date b {
          color: #92386f;
        }
        #theme-medium.medium-newgame .medium-post-date span {
          color: #7a5f8c;
        }
        #theme-medium.medium-newgame .medium-post-tag {
          color: #87537d;
        }
        #theme-medium.medium-newgame .medium-article-rx {
          border-block: 3px dashed #d9b5dd;
        }
        #theme-medium.medium-newgame .medium-article-around {
          border-block: 3px dashed #d9b5dd;
        }
        #theme-medium.medium-newgame .medium-ai-summary {
          max-width: var(--reading-width);
          border: 3px solid #fff;
          border-radius: 16px;
          background: #f3e8fc;
        }
        #theme-medium.medium-newgame #article-wrapper .notion-callout {
          border-radius: 14px;
          background: #fdeef6 !important;
        }
        #theme-medium.medium-newgame #article-wrapper .notion-quote {
          border-left-color: #85cbd5 !important;
          background: #f0f9fb !important;
        }
        /* Everything outside the article reads from the same pale window. */
        #theme-medium.medium-newgame
          :is(
            .medium-archive-chart,
            .medium-archive-group,
            .medium-taxonomy,
            .medium-not-found
          ) {
          border: 3px solid #fff;
          border-radius: 18px 5px 18px 5px;
          background: #fffaff;
          box-shadow: 5px 5px 0 #76549b3b;
        }
        #theme-medium.medium-newgame .medium-archive-chart {
          height: 236px;
          margin: 0 5px 26px 0;
          padding: 18px 22px 44px;
        }
        #theme-medium.medium-newgame .medium-archive-chart i {
          border-radius: 7px 7px 0 0;
          background: linear-gradient(#f0a3cb, #a98bdd);
        }
        #theme-medium.medium-newgame
          .medium-archive-chart
          a:is(:hover, :focus-visible)
          i {
          background: #68487f;
        }
        #theme-medium.medium-newgame .medium-archive-group {
          margin: 0 5px 22px 0;
          padding: 22px 26px;
        }
        #theme-medium.medium-newgame .medium-archive-year {
          color: #92386f;
        }
        #theme-medium.medium-newgame .medium-archive-row {
          padding-inline: 10px;
          border-bottom-color: #efe1f4;
        }
        #theme-medium.medium-newgame .medium-archive-row:last-child {
          border-bottom: 0;
        }
        #theme-medium.medium-newgame .medium-archive-row:hover {
          border-radius: 9px;
          background: #f4e9fa;
        }
        #theme-medium.medium-newgame .medium-taxonomy {
          margin: 28px 5px 24px 0;
          padding: 24px 26px;
        }
        #theme-medium.medium-newgame .medium-search-panel .medium-taxonomy {
          margin: 0;
          padding: 26px 0 0;
          border: 0;
          background: none;
          box-shadow: none;
        }
        #theme-medium.medium-newgame .medium-not-found {
          margin: 36px auto;
          padding: 36px 30px;
        }
        #theme-medium.medium-newgame .medium-tag-cloud {
          gap: 9px;
          padding: 14px 0 4px;
        }
        #theme-medium.medium-newgame
          :is(.medium-category-link, .medium-tag-link) {
          padding: 6px 12px;
          border: 1px solid #ddc9e7;
          border-radius: 9px;
          background: #f3e8fc;
          color: #624477;
          box-shadow: none;
        }
        #theme-medium.medium-newgame
          :is(.medium-category-link, .medium-tag-link)
          sup {
          color: inherit;
        }
        #theme-medium.medium-newgame
          :is(.medium-category-link, .medium-tag-link):is(
            .is-selected,
            :hover,
            :focus-visible
          ) {
          border-color: #68487f;
          background: #68487f;
          color: #fff;
        }
        #theme-medium.medium-newgame .medium-article-tags {
          gap: 9px;
          margin-bottom: 22px;
        }
        #theme-medium.medium-newgame .medium-button {
          border-radius: 12px;
        }
        #theme-medium.medium-newgame
          :is(.medium-to-top, .medium-toc-toggle, .medium-toc-panel) {
          border-radius: 14px;
        }
        .ng-save-data {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 26px;
          margin: 18px 0 0;
          color: #fff;
        }
        .ng-save-data dt {
          color: #fff3ad;
          font-size: 13px;
        }
        .ng-save-data dd {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }
        @media (min-width: 1200px) {
          #theme-medium.medium-newgame.medium-reading:not(
              .medium-full-width
            ):has(.medium-desktop-toc)
            #container-inner {
            max-width: 780px;
            margin-left: calc(50% - 510px);
          }
          #theme-medium.medium-newgame.medium-reading:not(
              .medium-full-width
            ):has(.medium-desktop-toc)
            .medium-footer {
            max-width: 780px;
            margin-left: calc(50% - 510px);
          }
        }
        @media (max-width: 767px) {
          #theme-medium.medium-newgame .medium-masthead {
            margin-top: 18px;
            padding: 0 18px 22px;
          }
          #theme-medium.medium-newgame .medium-bag-kind {
            margin: 0 -18px;
            padding: 9px 18px;
          }
          #theme-medium.medium-newgame .medium-bag-form {
            flex-basis: 100%;
          }
          #theme-medium.medium-newgame .medium-archive-chart {
            height: 200px;
            padding-inline: 12px;
          }
          #theme-medium.medium-newgame
            :is(.medium-archive-group, .medium-taxonomy) {
            padding: 18px 14px;
          }
          #theme-medium.medium-newgame .medium-archive-row {
            padding-inline: 4px;
          }
          .ng-save-data {
            grid-column: 1;
            grid-row: 6;
            z-index: 2;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .ng-character-scene:has(.ng-hero-art:hover) {
            scale: 1;
          }
          .ng-card-art:hover {
            transform: none;
          }
          .ng-unlock-opening {
            background: #9770b7;
          }
          .ng-unlock-opening[data-stage='cover'] {
            animation: ng-unlock-cover-still 1ms both;
          }
          .ng-unlock-opening[data-stage='reveal'] {
            animation: ng-unlock-reveal-still 180ms both;
          }
          .ng-unlock-opening > div {
            transform: none;
          }
          #theme-medium.medium-newgame *,
          #theme-medium.medium-newgame *::before,
          #theme-medium.medium-newgame *::after,
          #theme-medium.medium-newgame::before,
          #theme-medium.medium-newgame::after,
          .ng-character-card::before {
            animation: none !important;
            transition: none !important;
          }
        }
        @media print {
          .ng-character-card,
          .ng-edge-mark,
          .ng-unlock-opening,
          .ng-hero {
            display: none !important;
          }
        }
      `}</style>
    </>
  )
}
