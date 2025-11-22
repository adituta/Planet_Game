// src/core/fleet.js
import { SHIPS, SHIP_STATS, SPEED_TECH_MAP } from './config.js'
import { S, now, fmt } from './state.js'
import { pushReport } from './reports.js'
import { resolveCombat, generateSpyReport } from './combat.js'


// === viteze ===
export function shipSpeedWithTech(key){
  const base = SHIPS[key].spd
  const cls = SHIP_STATS[key]?.speedClass || 'comb'
  const techName = SPEED_TECH_MAP[cls]
  const lvl = S.resLv[techName] || 0
  const mult = 1 + 0.10 * lvl
  return base * mult
}

export function fleetSpeed(pack){
  const keys = Object.keys(pack)
  if(!keys.length) return 0
  const speeds = keys.map(k => shipSpeedWithTech(k))
  return Math.min(...speeds)
}

export function distance(a, b){
  const dg = Math.abs((a.g || 1) - (b.g || 1))
  const ds = Math.abs((a.s || 1) - (b.s || 1))
  const dp = Math.abs((a.p || 1) - (b.p || 1))
  return dg * 20000 + ds * 95 + dp * 5 + 10
}

export function estimateETA(pack, target){
  const spd = fleetSpeed(pack)
  if(!spd) return 0
  const origin = (S.player && S.player.home) || { g:1, s:1, p:1 }
  const dist = distance(origin, target)
  return Math.ceil((dist * 1000) / spd)
}

// === cargo & consum deuteriu ===

export function calcFleetCargo(pack){
  return Object.entries(pack).reduce(
    (sum, [k, n]) => sum + (SHIPS[k]?.cargo || 0) * n,
    0
  )
}

export function calcDeutCost(pack, origin, target){
  const dist = distance(origin, target)
  // dist = funcția ta existentă (dg*20000 + ds*95 + ...)

  // total fuel = sum(fuel_nava * număr_nave)
  const totalFuel = Object.entries(pack).reduce(
    (sum, [k, n]) => sum + (SHIPS[k]?.fuel || 0) * n,
    0
  )

  // dacă nu se mișcă sau nu avem fuel definit, nu consumăm
  if(dist <= 0 || totalFuel <= 0) return 0

  // formula simplă:
  // consum = totalFuel * dist / 10000
  const raw = totalFuel * dist / 10000

  // rotunjim în sus și garantăm minim 1 deut dacă distanța > 0
  const cost = Math.max(1, Math.ceil(raw))

  return cost
}


// === misiuni flotă ===

export function scheduleMission(type, target, pack){
  const spd = fleetSpeed(pack)
  if(spd <= 0){
    pushReport('Selectează cel puțin 1 navă.')
    return null
  }

  const origin = (S.player && S.player.home) || { g:1, s:1, p:1 }
  const dist = distance(origin, target)
  const tSec = Math.ceil((dist * 1000) / spd)

  // cost deuteriu
  const deutCost = calcDeutCost(pack, origin, target)
  if(deutCost > 0 && (S.res.D || 0) < deutCost){
    pushReport(`Nu ai suficient deuteriu pentru această misiune (necesar ${fmt(deutCost)}).`)
    return null
  }

  // plătim deuteriu
  if(deutCost > 0){
    S.res.D -= deutCost
  }

  // scoatem navele din flotă
  Object.entries(pack).forEach(([k, n]) => {
    S.ships[k] = Math.max(0, (S.ships[k] || 0) - n)
  })

  const id = Math.random().toString(36).slice(2, 8)
  const nowms = now()

  const mission = {
    id,
    type,       // 'spy' | 'attack' | 'transport'
    origin,
    target,
    pack,
    depart:  nowms,
    arrive:  nowms + tSec * 1000,
    returnAt:nowms + tSec * 2000,
    state: 'outbound', // 'outbound' | 'return' | 'done'
    result: null,
    losses: null,
    loot: { M:0, C:0, D:0 },
    deutCost,
  }

  S.fleets.push(mission)
  pushReport(
    `Flotă lansată (#${mission.id}) către G${target.g}/S${target.s}/${target.p}. ETA ${tSec}s. ` +
    (deutCost ? `Cost deuteriu: ${fmt(deutCost)}.` : '')
  )

  return mission
}

export function processMissions(){
  const t = now()
  let changed = false

  for(const m of S.fleets){

    if(m.state === 'outbound' && t >= m.arrive){
      // sosire

      if(m.type === 'spy'){
        const intel = S.resLv.Espionage || 0
        const rep = generateSpyReport(m.target, intel)
        m.result = rep
        pushReport(`<b>Misiune #${m.id} – Spionaj</b><br>${rep}`)
      }
      
      else if(m.type === 'attack'){
        const r = resolveCombat(m.pack, m.target)
        m.result = r
        m.losses = r.losses
        m.loot   = r.loot || {M:0,C:0,D:0}
        const lootText = (m.loot.M || m.loot.C || m.loot.D)
          ? ` Loot: M ${fmt(m.loot.M)}, C ${fmt(m.loot.C)}, D ${fmt(m.loot.D)}.`
          : ''
        pushReport(
          `<b>Misiune #${m.id} – Atac</b> la G${m.target.g}/S${m.target.s}/${m.target.p}: ${r.summary}${lootText}`
        )
      }
      
      else if(m.type === 'transport'){
        m.result = 'Transport efectuat.'
        pushReport(`<b>Misiune #${m.id} – Transport</b>: transport finalizat.`)
      }

      m.state = 'return'
      changed = true
    }

    if(m.state === 'return' && t >= m.returnAt){
      // reîntoarcere
      Object.entries(m.pack).forEach(([k, n]) => {
        const lost = m.losses?.[k] || 0
        S.ships[k] = (S.ships[k] || 0) + (n - lost)
      })

      // loot se încarcă la întoarcere
      if(m.loot && (m.loot.M || m.loot.C || m.loot.D)){
        S.res.M += m.loot.M || 0
        S.res.C += m.loot.C || 0
        S.res.D += m.loot.D || 0
        pushReport(
          `Flota #${m.id} a revenit cu: M ${fmt(m.loot.M)}, C ${fmt(m.loot.C)}, D ${fmt(m.loot.D)}.`
        )
      }else{
        pushReport(`Flota #${m.id} a revenit pe orbită.`)
      }

      m.state = 'done'
      changed = true
    }
  }

  return changed
}
