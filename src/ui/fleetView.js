// src/ui/fleetView.js
import { S, fmt } from '../core/state.js'
import { SHIPS } from '../core/config.js'
import { byId, s2hms } from '../core/utils.js'
import {
  estimateETA,
  scheduleMission,
  calcFleetCargo,
  calcDeutCost,
} from '../core/fleet.js'
import { pushReport } from '../core/reports.js'

export function renderFleet(){
  const tbl = byId('fleetTable')
  if(!tbl) return

  let html = '<tr><th>Unitate</th><th class="right">Ai</th><th class="right">Trimiți</th></tr>'
  Object.entries(S.ships).forEach(([k, n]) => {
    html += `
      <tr>
        <td>${SHIPS[k]?.name || k}</td>
        <td class="right">${fmt(n)}</td>
        <td class="right">
          <input id="send_${k}" type="number" min="0" value="0" style="width:100px">
        </td>
      </tr>`
  })
  tbl.innerHTML = html

  bindETAInputs()
  renderMissions()
  updateETABox()

  const btnSend = byId('sendMission')
  if(btnSend) btnSend.onclick = handleSendMission
}

export function renderMissions(){
  const box = byId('missionsList')
  if(!box) return

  const nowms = Date.now()
  const active = (S.fleets || []).filter(m => m.state !== 'done')

  if(!active.length){
    box.innerHTML = '<div class="hint">Nicio misiune activă.</div>'
    return
  }

  box.innerHTML = active.map(m => {
    const left = m.state === 'outbound'
      ? Math.max(0, Math.ceil((m.arrive - nowms) / 1000))
      : Math.max(0, Math.ceil((m.returnAt - nowms) / 1000))
    const phase = m.state === 'outbound' ? 'zboară' : 'revenire'
    return `<div class="item">
      <div>#${m.id} • ${m.type} → G${m.target.g}/S${m.target.s}/${m.target.p} <span class="hint">(${phase})</span></div>
      <div class="badge">${s2hms(left)}</div>
    </div>`
  }).join('')
}

export function updateETABox(){
  const etaBox = byId('etaBox')
  if(!etaBox) return

  const pack = {}
  Object.keys(S.ships).forEach(k => {
    const el = byId('send_' + k)
    if(!el) return
    const n = +el.value || 0
    if(n > 0) pack[k] = n
  })

  const tgt = {
    g: +byId('tg')?.value || 1,
    s: +byId('ts')?.value || 1,
    p: +byId('tp')?.value || 1,
  }

  if(Object.keys(pack).length === 0){
    etaBox.textContent = 'Selectează nave pentru a calcula ETA.'
    return
  }

  const eta = estimateETA(pack, tgt)
  const origin = (S.player && S.player.home) || { g:1, s:1, p:1 }
  const costDeut = calcDeutCost(pack, origin, tgt)
  const cargo = calcFleetCargo(pack)

  etaBox.textContent =
    `ETA: ${eta ? s2hms(eta) : '—'} • Cargo total: ${fmt(cargo)} • Cost deuteriu: ${fmt(costDeut)}`
}

function bindETAInputs(){
  Object.keys(S.ships).forEach(k => {
    const el = byId('send_' + k)
    if(el) el.addEventListener('input', updateETABox)
  })
  ;['tg','ts','tp'].forEach(id => {
    const el = byId(id)
    if(el) el.addEventListener('input', updateETABox)
  })
}

function handleSendMission(){
  const type = byId('mission')?.value || 'spy'
  const g = parseInt(byId('tg')?.value || '0', 10)
  const s = parseInt(byId('ts')?.value || '0', 10)
  const p = parseInt(byId('tp')?.value || '0', 10)

  if(!g || !s || !p){
    pushReport('<span class="warn">Completează coordonatele G/S/P.</span>')
    return
  }

  const pack = {}
  let invalid = false

  Object.keys(S.ships).forEach(k => {
    const el = byId('send_' + k)
    if(!el) return
    const n = +el.value || 0
    if(n > 0){
      if(n > (S.ships[k] || 0)){
        pushReport(`<span class="warn">Nu ai suficiente ${SHIPS[k].name}</span>`)
        invalid = true
      }else{
        pack[k] = n
      }
    }
  })

  if(invalid) return
  if(Object.keys(pack).length === 0){
    pushReport('Selectează cel puțin 1 navă.')
    return
  }

  const mission = scheduleMission(type, { g, s, p }, pack)
  if(!mission) return // de ex. deuteriu insuficient

  // reset inputuri
  Object.keys(S.ships).forEach(k => {
    const el = byId('send_' + k)
    if(el) el.value = '0'
  })
  updateETABox()
}
