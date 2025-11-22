// src/core/economy.js
import { PROD } from './config.js'
import { S } from './state.js'

export function storageCaps(){
  const ms = PROD.MetalStorage
  const cs = PROD.CrystalStorage
  const ds = PROD.DeutStorage

  const mc = ms.baseCap*Math.pow(ms.growth, S.prod.MetalStorage||0)
  const cc = cs.baseCap*Math.pow(cs.growth, S.prod.CrystalStorage||0)
  const dc = ds.baseCap*Math.pow(ds.growth, S.prod.DeutStorage||0)

  S.res.MCap=mc
  S.res.CCap=cc
  S.res.DCap=dc
}

export function productionPerSec(){
  const energyBonus = 1 + 0.05*(S.resLv.Energy||0)
  const sp = PROD.SolarPlant
  const fr = PROD.FusionReactor

  const eSolarBase = 20*Math.pow(sp.growth, S.prod.SolarPlant||0)
  const eFusionBase = 35*Math.pow(fr.growth, S.prod.FusionReactor||0)
  const energyCap = (eSolarBase + eFusionBase) * energyBonus

  const deutUse = (S.prod.FusionReactor||0) * (fr.deutUse||0) / 10

  const mm = PROD.IronMine
  const cm = PROD.CrystalMine
  const ds = PROD.DeutSynth

  const prodM = mm.base*Math.pow(mm.growth,S.prod.IronMine||0)
  const prodC = cm.base*Math.pow(cm.growth,S.prod.CrystalMine||0)
  const prodD = ds.base*Math.pow(ds.growth,S.prod.DeutSynth||0)

  const energyUse = 2*(S.prod.IronMine||0)+2*(S.prod.CrystalMine||0)+3*(S.prod.DeutSynth||0)
  const f = Math.min(1, energyCap/Math.max(1,energyUse))

  return { prodM:prodM*f, prodC:prodC*f, prodD:prodD*f - deutUse, E:energyCap-energyUse, ECap:energyCap }
}

export function tickEconomy(dt){
  const p = productionPerSec()
  S.res.M = Math.min(S.res.MCap, S.res.M + p.prodM*dt)
  S.res.C = Math.min(S.res.CCap, S.res.C + p.prodC*dt)
  S.res.D = Math.min(S.res.DCap, S.res.D + p.prodD*dt)
  S.res.E = Math.max(0, p.E)
  S.res.ECap = p.ECap
}
