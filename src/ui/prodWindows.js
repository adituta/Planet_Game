// src/ui/prodWindows.js
import { checkRequirements } from '../core/requirements.js'
import { PROD, FAC, RES, SHIPS, DEF } from '../core/config.js'
import { S, fmt } from '../core/state.js'
import { storageCaps } from '../core/economy.js'
import { can, pay, timeWithBonuses, scaleCost } from '../core/costs.js'
import { queueJob } from '../core/queues.js'
import { byId } from '../core/utils.js'
import { btnPrimary, row, renderQueue } from './common.js'
import { pushReport } from '../core/reports.js'

/* --- helperi pentru restricții --- */

function buildingQueueSize(){
  return (S.qProd?.length || 0) + (S.qFac?.length || 0)
}

function isShipyardUpgrading(){
  return (S.qFac || []).some(j => j.type === 'fac' && j.key === 'Shipyard')
}

function isLabUpgrading(){
  return (S.qFac || []).some(j => j.type === 'fac' && j.key === 'ResearchLab')
}

function isResearchBusy(){
  return (S.qRes || []).length > 0
}

/* --- Producție --- */

export function renderProd(){
  storageCaps()
  const root = byId('prodList')
  if(!root) return
  root.innerHTML = ''

  const queueFull = buildingQueueSize() >= 3

  Object.entries(PROD).forEach(([k, cfg]) => {
    const isStorage = cfg.baseCap != null
    const lvl = S.prod[k] || 0
    const cost = scaleCost(cfg.cost, lvl)
    const t = timeWithBonuses(cfg.baseTime, lvl)

    const btn = btnPrimary(isStorage ? 'Upgrade depozit' : 'Upgrade', () => {
      if(buildingQueueSize() >= 3){
        pushReport('Poți avea maxim 3 clădiri în construcție simultan.')
        return
      }
      if(!can(cost)) return
      pay(cost)
      const finish = Date.now() + t * 1000
      queueJob(S.qProd, {
        type:'prod',
        key:k,
        inc:1,
        label:`${cfg.name} → lvl ${lvl + 1}`,
        finishAt:finish,
      })
      renderQueues()
      renderProd()
    })
    btn.disabled = !can(cost) || queueFull

    const info = isStorage
      ? `Capacitate: ${fmt(cfg.baseCap*Math.pow(cfg.growth, lvl))} • Timp: ${Math.ceil(t)}s • Cost: M ${fmt(cost.M)} / C ${fmt(cost.C)} / D ${fmt(cost.D)}`
      : `Nivel: ${lvl} • Timp: ${Math.ceil(t)}s • Cost: M ${fmt(cost.M)} / C ${fmt(cost.C)} / D ${fmt(cost.D)}`

    root.appendChild(row(cfg.name, info, btn, cfg.icon))
  })
}

/* --- Facilități --- */

export function renderFac(){
  const root = byId('facList')
  if(!root) return
  root.innerHTML = ''

  const queueFull = buildingQueueSize() >= 3

  Object.entries(FAC).forEach(([k, cfg]) => {
    const lvl = S.fac[k] || 0
    const cost = scaleCost(cfg.cost, lvl)
    const t = timeWithBonuses(cfg.baseTime, lvl)

        const req = checkRequirements('fac', k)

    const btn = btnPrimary('Upgrade', () => {
      if(!req.ok){
        pushReport(`Nu poți upgrada ${cfg.name}: lipsesc ${req.messages.join(', ')}`)
        return
      }
      if(buildingQueueSize() >= 3){
        pushReport('Poți avea maxim 3 clădiri în construcție simultan.')
        return
      }
      if(!can(cost)) return
      pay(cost)
      const finish = Date.now() + t * 1000
      queueJob(S.qFac, {
        type:'fac',
        key:k,
        inc:1,
        label:`${cfg.name} → lvl ${lvl + 1}`,
        finishAt:finish,
      })
      renderQueues()
      renderFac()
    })
    btn.disabled = !can(cost) || queueFull || !req.ok




    const extra = k === 'MissileSilo'
      ? ` • Cap rachete: ${(cfg.cap || 10) * (1 + lvl)}`
      : ''

    let info = `Nivel: ${lvl} • Timp: ${Math.ceil(t)}s • Cost: M ${fmt(cost.M)} / C ${fmt(cost.C)} / D ${fmt(cost.D)}${extra}`
    if(!req.ok){
      info += ` • Necesită: ${req.messages.join(', ')}`
    }
    root.appendChild(row(cfg.name, info, btn, cfg.icon))

  })
}

/* --- Cercetare --- */

export function renderRes(){
  const root = byId('resList')
  if(!root) return
  root.innerHTML = ''

  const labOk = (S.fac.ResearchLab || 0) > 0
  const busy = isResearchBusy()
  const labUp = isLabUpgrading()

  const hints = {
    Energy:'+5% energie',
    Weapons:'+10% atac',
    Defense:'-5% daune primite',
    Armour:'+10% HP',
    Computers:'+sloturi flotă, -timp șantier',
    Espionage:'+informații misiune',
    Laser:'+5% dmg laser',
    Plasma:'+5% dmg plasma',
    Combustion:'+viteză nave ușoare',
    Impulse:'+viteză nave medii',
    Hyper:'+viteză nave mari',
  }

  Object.entries(RES).forEach(([k, cfg]) => {
    const lvl = S.resLv[k] || 0
    const baseCost = cfg.cost || {M:0,C:0,D:0}
    const cost = scaleCost(baseCost, lvl)
    const t = timeWithBonuses(10 + lvl * 4, lvl)
    const req = checkRequirements('res', k)

    const btn = btnPrimary('Cercetează', () => {
      if(!labOk || labUp){
        pushReport('Laboratorul de cercetare nu este disponibil.')
        return
      }
      if(isResearchBusy()){
        pushReport('Poți avea o singură cercetare în desfășurare.')
        return
      }
      if(!req.ok){
        pushReport(`Nu poți cerceta ${cfg.name}: lipsesc ${req.messages.join(', ')}`)
        return
      }
      if(!can(cost)) return
      pay(cost)
      const finish = Date.now() + t * 1000
      queueJob(S.qRes, {
        type:'res',
        key:k,
        inc:1,
        label:`Cercetare ${cfg.name} → lvl ${lvl + 1}`,
        finishAt:finish,
      })
      renderQueues()
      renderRes()
    })
    btn.disabled = !labOk || !can(cost) || busy || labUp || !req.ok

    const stateHint = labUp
      ? ' (laborator în upgrade)'
      : busy
        ? ' (altă cercetare în desfășurare)'
        : ''

    let info = `Nivel: ${lvl} • ${hints[k] || ''} • Timp: ${Math.ceil(t)}s • Cost: M ${fmt(cost.M)} / C ${fmt(cost.C)} / D ${fmt(cost.D)}${stateHint}`
    if(!req.ok){
      info += ` • Necesită: ${req.messages.join(', ')}`
    }
    root.appendChild(row(cfg.name, info, btn, cfg.icon))

  })
}

/* --- Șantier Naval --- */

export function renderYard(){
  const root = byId('yardList')
  if(!root) return
  root.innerHTML = ''

  const yardOk = (S.fac.Shipyard || 0) > 0
  const yardUp = isShipyardUpgrading()

  Object.entries(SHIPS).forEach(([k, cfg]) => {
    const c = cfg.cost
    const tBase = timeWithBonuses(cfg.baseTime, S.fac.Shipyard || 0)
    const req = checkRequirements('ship', k)

    // input pentru cantitate
    const qtyInput = document.createElement('input')
    qtyInput.type = 'number'
    qtyInput.min = '1'
    qtyInput.value = '1'
    qtyInput.style.width = '70px'

    const btn = btnPrimary('Construiește', () => {
      if(!yardOk || yardUp){
        pushReport('Șantierul naval nu este disponibil.')
        return
      }
       if(!req.ok){
        pushReport(`Nu poți construi ${cfg.name}: lipsesc ${req.messages.join(', ')}`)
        return
      }
      const qty = Math.max(1, parseInt(qtyInput.value || '1', 10))
      const totalCost = {
        M: (c.M || 0) * qty,
        C: (c.C || 0) * qty,
        D: (c.D || 0) * qty,
      }
      if(!can(totalCost)){
        pushReport('Resurse insuficiente pentru această cantitate.')
        return
      }
      pay(totalCost)
      const finish = Date.now() + tBase * qty * 1000
      queueJob(S.qYard, {
        type:'ship',
        key:k,
        inc:qty,
        label:`${qty} x ${cfg.name}`,
        finishAt:finish,
      })
      renderQueues()
      renderYard()
    })
    btn.disabled = !yardOk || yardUp || !can(c) || !req.ok

   let info = `Ai: ${S.ships[k] || 0} • Timp pe unitate: ${Math.ceil(tBase)}s • Cost / unitate: M ${fmt(c.M)} / C ${fmt(c.C)} / D ${fmt(c.D)}` +
      (yardUp ? ' • (șantier în upgrade)' : '')

    if(!req.ok){
      info += ` • Necesită: ${req.messages.join(', ')}`
    }
    const wrapper = row(cfg.name, info, document.createElement('span'), cfg.icon)

    const right = wrapper.lastChild
    right.innerHTML = ''
    right.appendChild(qtyInput)
    right.appendChild(btn)

    root.appendChild(wrapper)
  })
}

/* --- Apărare --- */

export function renderDef(){
  const root = byId('defList')
  if(!root) return
  root.innerHTML = ''

  Object.entries(DEF).forEach(([k, cfg]) => {
    const c = cfg.cost
    const tBase = timeWithBonuses(cfg.baseTime, S.fac.Shipyard || 0)
    const req = checkRequirements('def', k);

    const qtyInput = document.createElement('input')
    qtyInput.type = 'number'
    qtyInput.min = '1'
    qtyInput.value = '1'
    qtyInput.style.width = '70px'

    const btn = btnPrimary('Construiește', () => {
        if(!req.ok){
            pushReport(`Nu poți construi ${cfg.name}: lipsesc ${req.messages.join(', ')}`)
            return
        }


      const qty = Math.max(1, parseInt(qtyInput.value || '1', 10))
      const totalCost = {
        M: (c.M || 0) * qty,
        C: (c.C || 0) * qty,
        D: (c.D || 0) * qty,
      }
      if(!can(totalCost)){
        pushReport('Resurse insuficiente pentru această cantitate.')
        return
      }
      pay(totalCost)
      const finish = Date.now() + tBase * qty * 1000
      queueJob(S.qDef, {
        type:'def',
        key:k,
        inc:qty,
        label:`${qty} x ${cfg.name}`,
        finishAt:finish,
      })
      renderQueues()
      renderDef()
    })
    btn.disabled = !can(c) || !req.ok

    let info = `Ai: ${S.def[k] || 0} • Timp pe unitate: ${Math.ceil(tBase)}s • Cost / unitate: M ${fmt(c.M)} / C ${fmt(c.C)} / D ${fmt(c.D)}`

    if(!req.ok){
      info += ` • Necesită: ${req.messages.join(', ')}`
    }
    
    const wrapper = row(cfg.name, info, document.createElement('span'), cfg.icon)

    const right = wrapper.lastChild
    right.innerHTML = ''
    right.appendChild(qtyInput)
    right.appendChild(btn)

    root.appendChild(wrapper)
  })
}

/* --- RENDER COZI --- */

export function renderQueues(){
  renderQueue(byId('prodQueue'), S.qProd)
  renderQueue(byId('facQueue'),  S.qFac)
  renderQueue(byId('resQueue'),  S.qRes)
  renderQueue(byId('yardQueue'), S.qYard)
  renderQueue(byId('defQueue'),  S.qDef)
}
