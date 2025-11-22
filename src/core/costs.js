// src/core/costs.js
import { S } from './state.js'
import { BUILDING_BALANCE } from './balance.js'

export function can(cost){
  return (
    (S.res.M || 0) >= (cost.M || 0) &&
    (S.res.C || 0) >= (cost.C || 0) &&
    (S.res.D || 0) >= (cost.D || 0)
  )
}

export function pay(cost){
  S.res.M -= cost.M || 0
  S.res.C -= cost.C || 0
  S.res.D -= cost.D || 0
}

export function timeWithBonuses(baseTime, level=0){
  const growth = Math.pow(BUILDING_BALANCE.LEVEL_TIME_GROWTH, level)
  const robotsLevels = S.fac.RobotFactory || 0
  const compLevels   = S.resLv.Computers  || 0

  const robotsBonus = 1 + BUILDING_BALANCE.ROBOT_FACTORY_TIME_BONUS_PER_LEVEL * robotsLevels
  const compsBonus  = 1 + BUILDING_BALANCE.COMPUTERS_TIME_BONUS_PER_LEVEL * compLevels

  return baseTime * growth / (robotsBonus * compsBonus)
}

// cost din ce în ce mai mare, redus puțin de RobotFactory
export function scaleCost(cost, lvl){
  const f = Math.max(0.25, 1 + 0.15 * lvl - 0.02 * (S.fac.RobotFactory || 0))
  return {
    M: Math.ceil((cost.M || 0) * f),
    C: Math.ceil((cost.C || 0) * f),
    D: Math.ceil((cost.D || 0) * f),
  }
}
