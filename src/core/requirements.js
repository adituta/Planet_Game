// src/core/requirements.js
import { S } from './state.js'
import { PROD, FAC, RES, SHIPS, DEF } from './config.js'

// cerințe pentru diverse elemente ale jocului
// NOTĂ: valorile sunt aproximative / de exemplu, le poți ajusta după gust
export const REQUIREMENTS = {
  fac: {
    Shipyard:     { fac:{ RobotFactory:1 } },
    ResearchLab:  { fac:{ Shipyard:1 } },
    MissileSilo:  { fac:{ Shipyard:2 } },
  },
  res: {
    Energy:      { fac:{ ResearchLab:1 } },
    Laser:       { fac:{ ResearchLab:1 } },
    Plasma:      { fac:{ ResearchLab:4 }, res:{ Energy:3, Laser:3 } },
    Weapons:     { fac:{ ResearchLab:1 } },
    Defense:     { fac:{ ResearchLab:1 } },
    Armour:      { fac:{ ResearchLab:1 } },
    Combustion:  { fac:{ ResearchLab:1 } },
    Impulse:     { fac:{ ResearchLab:2 }, res:{ Combustion:2 } },
    Hyper:       { fac:{ ResearchLab:3 }, res:{ Impulse:3 } },
    Espionage:   { fac:{ ResearchLab:2 } },
    Computers:   { fac:{ ResearchLab:2 } },
  },
  ship: {
    LightFighter:{ fac:{ Shipyard:1 }, res:{ Combustion:1, Weapons:1 } },
    HeavyFighter:{ fac:{ Shipyard:2 }, res:{ Impulse:1, Weapons:2, Armour:1 } },
    Battleship:  { fac:{ Shipyard:3 }, res:{ Impulse:3, Weapons:3, Armour:2 } },
    Bomber:      { fac:{ Shipyard:4 }, res:{ Hyper:4, Plasma:3 } },
    Destroyer:   { fac:{ Shipyard:5 }, res:{ Hyper:5, Weapons:5 } },
    Probe:       { fac:{ Shipyard:2 }, res:{ Combustion:2, Espionage:1 } },
  },
  def: {
    RocketLauncher:{ fac:{ Shipyard:1 }, res:{ Weapons:1 } },
    LightLaser:    { fac:{ Shipyard:2 }, res:{ Laser:1 } },
    HeavyLaser:    { fac:{ Shipyard:3 }, res:{ Laser:3, Weapons:3 } },
    GaussCannon:   { fac:{ Shipyard:4 }, res:{ Weapons:4, Armour:4 } },
    PlasmaTurret:  { fac:{ Shipyard:5 }, res:{ Plasma:5 } },
    SmallShield:   { fac:{ Shipyard:3 }, res:{ Energy:3 } },
    LargeShield:   { fac:{ Shipyard:5 }, res:{ Energy:5 } },
    ABM:           { fac:{ MissileSilo:1 }, res:{ Defense:2 } },
  },
}

// map pentru nume frumoase
const nameMaps = {
  prod: PROD,
  fac:  FAC,
  res:  RES,
  ship: SHIPS,
  def:  DEF,
}

function getName(cat, key){
  const map = nameMaps[cat] || {}
  return map[key]?.name || key
}

// verifică dacă cerințele sunt îndeplinite
export function checkRequirements(cat, key){
  const req = REQUIREMENTS[cat]?.[key]
  if(!req) return { ok:true, messages:[] }

  let ok = true
  const messages = []

  const checkBlock = (blockCat, stateObj, labelFn) => {
    const blk = req[blockCat]
    if(!blk) return
    Object.entries(blk).forEach(([k,lvl]) => {
      const cur = stateObj[k] || 0
      if(cur < lvl){
        ok = false
        messages.push(`${getName(blockCat, k)} nivel ${lvl}`)
      }
    })
  }

  checkBlock('fac', S.fac || {},  (k)=>getName('fac',k))
  checkBlock('prod', S.prod || {},(k)=>getName('prod',k))
  checkBlock('res', S.resLv || {},(k)=>getName('res',k))

  return { ok, messages }
}

// formatăm cerințele pentru Tech Tree (nu ne uităm la S, doar la cerințe)
export function formatRequirements(cat, key){
  const req = REQUIREMENTS[cat]?.[key]
  if(!req) return '—'

  const parts = []

  const formatBlock = (blockCat, labelFn) => {
    const blk = req[blockCat]
    if(!blk) return
    Object.entries(blk).forEach(([k,lvl]) => {
      parts.push(`${getName(blockCat, k)} nivel ${lvl}`)
    })
  }

  formatBlock('fac')
  formatBlock('prod')
  formatBlock('res')

  return parts.length ? parts.join(', ') : '—'
}
