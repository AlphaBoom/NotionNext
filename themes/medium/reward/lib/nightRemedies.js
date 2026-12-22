// Choices with a price. Kits set the first minute; folk remedies bend the rest.
import { cue, toast } from './nightCore'

export const KITS = [
  {
    id: 'quill',
    name: '飞刺',
    mark: '↗',
    good: '均衡，3 次重抽',
    cost: '没有特长',
    apply() {}
  },
  {
    id: 'pine',
    name: '松果',
    mark: '◎',
    good: '自带 2 颗松果，生命 +2，翻滚伤害翻倍',
    cost: '飞刺慢三成，重抽 1 次',
    apply(run) {
      run.upgrades.orbit = 2
      run.player.orbit = 2
      run.player.maxHp += 2
      run.player.hp += 2
      run.player.rollPower *= 2
      run.player.rate *= 1.35
      run.rerolls = 1
    }
  },
  {
    id: 'storm',
    name: '雷种',
    mark: 'ϟ',
    good: '自带 2 级闪电，炸毛充能快一半',
    cost: '生命 -2，重抽 1 次',
    apply(run) {
      run.upgrades.storm = 2
      run.mods.energy *= 1.5
      run.player.maxHp -= 2
      run.player.hp -= 2
      run.rerolls = 1
    }
  }
]

export function chooseKit(run, id) {
  const kit = KITS.find(k => k.id === id)
  if (!kit || run.phase !== 'ready' || run.kit || run.mode !== 'endless')
    return false
  run.kit = id
  kit.apply(run)
  return true
}

export const REMEDIES = [
  {
    id: 'strong',
    name: '猛药',
    mark: '✦',
    good: '全部伤害 +60%',
    cost: '生命上限 -2',
    fits: run => run.player.maxHp > 3,
    apply(run) {
      run.mods.damage *= 1.6
      run.player.maxHp -= 2
      run.player.hp = Math.min(run.player.hp, run.player.maxHp)
    }
  },
  {
    id: 'mint',
    name: '提神薄荷',
    mark: '»',
    good: '翻滚冷却 -35%，移速 +12%',
    cost: '敌人移速 +10%',
    apply(run) {
      run.player.rollEvery *= 0.65
      run.player.speed = Math.min(260, run.player.speed * 1.12)
      run.mods.foeSpeed *= 1.1
    }
  },
  {
    id: 'incense',
    name: '引魂香',
    mark: '▤',
    good: '经验 +45%',
    cost: '敌人多三成',
    apply(run) {
      run.mods.xp *= 1.45
      run.mods.foeCount *= 1.3
    }
  },
  {
    id: 'syrup',
    name: '安眠糖浆',
    mark: '☾',
    good: '敌人移速 -15%',
    cost: '飞刺间隔 +15%',
    apply(run) {
      run.mods.foeSpeed *= 0.85
      run.player.rate *= 1.15
    }
  },
  {
    id: 'coating',
    name: '厚糖衣',
    mark: '♡',
    good: '生命上限 +3，立刻回满',
    cost: '全部伤害 -15%',
    fits: run => run.player.maxHp < 18,
    apply(run) {
      run.player.maxHp = Math.min(20, run.player.maxHp + 3)
      run.player.hp = run.player.maxHp
      run.mods.damage *= 0.85
    }
  },
  {
    id: 'glass',
    name: '玻璃药瓶',
    mark: '✧',
    good: '飞刺 +2，暴击 +15%',
    cost: '每次受伤多掉 1 点',
    fits: run => run.mods.hurt < 1,
    apply(run) {
      run.player.quills += 2
      run.player.crit += 0.15
      run.mods.hurt += 1
    }
  },
  {
    id: 'ginger',
    name: '老姜汤',
    mark: '✺',
    good: '炸毛充能翻倍',
    cost: '药包不再出现',
    fits: run => !run.mods.noPackets,
    apply(run) {
      run.mods.energy *= 2
      run.mods.noPackets = true
    }
  },
  {
    id: 'greedy',
    name: '贪心方子',
    mark: '▣',
    good: '每只药箱多开一份',
    cost: '敌人生命 +20%',
    fits: run => run.mods.chest < 3,
    apply(run) {
      run.mods.chest++
      run.mods.foeHp *= 1.2
    }
  }
]

/** Two remedies, never the same pair of effects twice; leaving is always free. */
export function offerRemedies(run, random) {
  const pool = REMEDIES.filter(
    r => !run.remedies.includes(r.id) && (!r.fits || r.fits(run))
  )
  const choices = []
  while (pool.length && choices.length < 2)
    choices.push(
      pool.splice(Math.floor(random(run, 'event') * pool.length), 1)[0]
    )
  run.pendingBargains = Math.max(0, run.pendingBargains - 1)
  if (!choices.length) return false
  run.bargain = choices
  run.phase = 'bargain'
  return true
}

export function takeRemedy(run, id) {
  if (run.phase !== 'bargain') return false
  const remedy = run.bargain.find(r => r.id === id)
  if (id && !remedy) return false
  if (remedy) {
    remedy.apply(run)
    run.remedies.push(id)
    toast(run, remedy.name, `${remedy.good}；${remedy.cost}`, 'gain')
    cue(run, 'level')
  } else run.player.hp = Math.min(run.player.maxHp, run.player.hp + 2)
  run.bargain = []
  run.phase = 'playing'
  return true
}
