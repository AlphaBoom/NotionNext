import { HEDGEHOG, HEDGEHOG_COLORS } from './hedgehogSprite'

// Original pixel drawings shared by both games and by the hidden theme.
export const WATCHER = [
  '00003000030000',
  '00033300333000',
  '00333333333300',
  '03333333333330',
  '33211333311233',
  '33211333311233',
  '33333333333333',
  '03331111113330',
  '03333333333330',
  '00333033033300',
  '00300030003000'
]

export const QUEEN = [
  '30000000000003',
  '33300200200333',
  '33330022003333',
  '33333222233333',
  '03323212323330',
  '00332222223300',
  '00033222233000',
  '00333122133300',
  '03330222203330',
  '03300022000330',
  '00000022000000'
]

export const BELL = [
  '00000033000000',
  '00000333300000',
  '00003333330000',
  '00033333333000',
  '00032133123000',
  '00333333333300',
  '00333333333300',
  '03322222222330',
  '03333333333330',
  '33333333333333',
  '00000022000000'
]

export const HORNED = [
  '30000000000003',
  '33000000000033',
  '03322222222330',
  '00222222222200',
  '02213222231220',
  '02211222211220',
  '22222222222222',
  '22221111112222',
  '22222222222222',
  '02222222222220',
  '02200220022020'
]

export const FROG = [
  '00330000003300',
  '03133000033130',
  '03333222233330',
  '00222222222200',
  '02222222222220',
  '02211111111220',
  '02222222222220',
  '32222222222223',
  '33022000022033',
  '30330000003303'
]

export const GOLEM = [
  '0033330000333300',
  '0333333003333330',
  '0333322222233330',
  '0033222222223300',
  '0022222222222200',
  '0222332222332220',
  '0222132222312220',
  '0222222222222220',
  '3222211111122223',
  '3322212121222233',
  '3322222222222233',
  '0022222222222200',
  '0033300000033300'
]

/** Every named boss, in the order the two games introduce them. */
export const BOSS_CAST = [
  {
    type: 'watcher',
    name: '夜巡者',
    game: 'night',
    rows: WATCHER,
    colors: { 1: '#ffffff', 2: '#2a0d1c', 3: '#e0463c' }
  },
  {
    type: 'queen',
    name: '蛾后',
    game: 'night',
    rows: QUEEN,
    colors: { 1: '#0b1535', 2: '#f3e2ff', 3: '#9a62d8' }
  },
  {
    type: 'bell',
    name: '沉钟',
    game: 'night',
    rows: BELL,
    colors: { 1: '#0b1535', 2: '#fff3b8', 3: '#c99a3f' }
  },
  {
    type: 'shadow',
    name: '你的影子',
    game: 'night',
    rows: HEDGEHOG,
    colors: {
      1: '#ff7f72',
      2: '#2a3a78',
      3: '#1c2a5e',
      4: '#0a1230',
      5: '#ff7f72'
    }
  },
  {
    type: 'hammer',
    name: '重槌',
    game: 'rush',
    rows: GOLEM,
    colors: { 1: '#ffffff', 2: '#b3261f', 3: '#4a5fa8' }
  },
  {
    type: 'roller',
    name: '滚石王',
    game: 'rush',
    rows: GOLEM,
    colors: { 1: '#14224f', 2: '#8b7a63', 3: '#d9cbb2' }
  },
  {
    type: 'weaver',
    name: '织灯蛾',
    game: 'rush',
    rows: FROG,
    colors: { 1: '#2a1140', 2: '#a36fe0', 3: '#ffe49a' }
  },
  {
    type: 'conductor',
    name: '指挥家',
    game: 'rush',
    rows: HORNED,
    colors: { 1: '#ffffff', 2: '#1c2a5e', 3: '#ff6a5e' }
  }
]

/** A crisp picture of a pixel drawing, small enough to sit in a stylesheet. */
export function spriteUrl(rows, colors) {
  const paths = {}
  rows.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (!colors[pixel]) return
      paths[pixel] = `${paths[pixel] || ''}M${x} ${y}h1v1h-1z`
    })
  )
  const body = Object.keys(paths)
    .map(key => `<path fill='${colors[key]}' d='${paths[key]}'/>`)
    .join('')
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${rows[0].length} ${rows.length}' shape-rendering='crispEdges'>${body}</svg>`
  ).replace(/'/g, '%27')}`
}

export const HEDGEHOG_URL = spriteUrl(HEDGEHOG, HEDGEHOG_COLORS)
