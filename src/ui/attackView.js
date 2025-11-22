// src/ui/attackView.js
import { S, fmt } from '../core/state.js'
import { SHIPS, SHIP_STATS } from '../core/config.js'
import { byId, s2hms } from '../core/utils.js'
import { estimateETA, scheduleMission } from '../core/fleet.js'
import { resolveCombat } from '../core/combat.js'
import { pushReport } from '../core/reports.js'

let ATK_SEL = {}

export function renderAttack(){
  const tbl = byId('attackTable')
  if(!tbl) return

  const g = +byId('atk_g')?.value || 1
  const s = +byId('atk_s')?.value || 1
  const p = +byId('atk_p')?.value || 1

  let html = '<tr><th>Unitate</th><th class="right">Ai</th><th class="right">Trimiți</th><th class="right">Acțiuni</th></tr>'

  Object.entries(S.ships).forEach(([k, n]) => {
    const val = ATK_SEL[k] || 0
    html += `
      <tr>
        <td>${SHIPS[k]?.name || k}</td>
        <td class="right">${fmt(n)}</td>
        <td class="right">
          <input id="atk_${k}" type="number" min="0" max="${n}" value="${val}" style="width:90px">
        </td>
        <td class="right">
          <button data-k="${k}" class="atkMinus">-</button>
          <button data-k="${k}" class="atkPlus">+</button>
          <button data-k="${k}" class="atkMax">max</button>
        </td>
      </tr>`
  })

  tbl.innerHTML = html

  // input-uri
  Object.keys(S.ships).forEach(k => {
    const inp = byId('atk_' + k)
    if(inp){
      inp.addEventListener('input', () => {
        const max = S.ships[k] || 0
        ATK_SEL[k] = Math.max(0, Math.min(+inp.value || 0, max))
        updateAttackSummary()
      })
    }
  })

  tbl.querySelectorAll('.atkMinus').forEach(b => {
    b.addEventListener('click', () => {
      const k = b.getAttribute('data-k')
      ATK_SEL[k] = Math.max(0, (ATK_SEL[k] || 0) - 1)
      const inp = byId('atk_' + k)
      if(inp) inp.value = ATK_SEL[k]
      updateAttackSummary()
    })
  })

  tbl.querySelectorAll('.atkPlus').forEach(b => {
    b.addEventListener('click', () => {
      const k = b.getAttribute('data-k')
      ATK_SEL[k] = Math.min(S.ships[k] || 0, (ATK_SEL[k] || 0) + 1)
      const inp = byId('atk_' + k)
      if(inp) inp.value = ATK_SEL[k]
      updateAttackSummary()
    })
  })

  tbl.querySelectorAll('.atkMax').forEach(b => {
    b.addEventListener('click', () => {
      const k = b.getAttribute('data-k')
      ATK_SEL[k] = S.ships[k] || 0
      const inp = byId('atk_' + k)
      if(inp) inp.value = ATK_SEL[k]
      updateAttackSummary()
    })
  })

  const btnClear = byId('btnAtkClear')
  if(btnClear){
    btnClear.onclick = () => {
      ATK_SEL = {}
      renderAttack()
    }
  }

  const btnMaxAll = byId('btnAtkMax')
  if(btnMaxAll){
    btnMaxAll.onclick = () => {
      Object.keys(S.ships).forEach(k => {
        ATK_SEL[k] = S.ships[k] || 0
      })
      renderAttack()
    }
  }

  const btnSend = byId('btnSendAttack')
  if(btnSend){
    btnSend.onclick = () => {
      const pack = collectPack()
      if(Object.keys(pack).length === 0){
        pushReport('Selectează cel puțin 1 navă.')
        return
      }
      const tgt = {
        g: +byId('atk_g')?.value || 1,
        s: +byId('atk_s')?.value || 1,
        p: +byId('atk_p')?.value || 1,
      }
      scheduleMission('attack', tgt, pack)
      ATK_SEL = {}
      renderAttack()
    }
  }

  ;['atk_g','atk_s','atk_p'].forEach(id => {
    const el = byId(id)
    if(el) el.addEventListener('input', updateAttackSummary)
  })

  updateAttackSummary()
}

function collectPack(){
  const pack = {}
  Object.keys(S.ships).forEach(k => {
    const inp = byId('atk_' + k)
    if(!inp) return
    const v = +inp.value || 0
    if(v > 0) pack[k] = v
  })
  return pack
}

export function updateAttackSummary(){
  const pack = collectPack()
  const tgt = {
    g: +byId('atk_g')?.value || 1,
    s: +byId('atk_s')?.value || 1,
    p: +byId('atk_p')?.value || 1,
  }

  const eta = estimateETA(pack, tgt)

  const atkBonus = 1 + 0.10 * (S.resLv.Weapons || 0)
  const atkPower = Object.entries(pack).reduce(
    (sum, [k, n]) => sum + (SHIP_STATS[k]?.atk || 0) * n,
    0
  ) * atkBonus

  const preview = Object.keys(pack).length
    ? resolveCombat(pack, tgt)
    : { win:false, summary:'Configurează flota pentru o previzualizare.' }

  const el = byId('atkSummary')
  if(!el) return

  el.innerHTML = `
    ETA: <b>${eta ? s2hms(eta) : '—'}</b><br>
    Putere atac (cu tech): <b>${fmt(Math.floor(atkPower))}</b><br>
    Previzualizare: <b>${preview.win ? 'Victorie probabilă' : 'Risc de înfrângere'}</b><br>
    <span class="hint">${preview.summary}</span>`
}

export function setAttackTarget(g, s, p){
  const gEl = byId('atk_g')
  const sEl = byId('atk_s')
  const pEl = byId('atk_p')
  if(gEl) gEl.value = g
  if(sEl) sEl.value = s
  if(pEl) pEl.value = p
  updateAttackSummary()
}
