// src/ui/nav.js
import { byId } from '../core/utils.js'
import { S, save } from '../core/state.js'
import {
  renderProd,
  renderFac,
  renderRes,
  renderYard,
  renderDef,
  renderQueues,
} from './prodWindows.js'
import { renderReports, updateReportBadge } from './reportsView.js'
import { renderFleet } from './fleetView.js'
import { renderAttack } from './attackView.js'
import { renderGalaxy } from './galaxyView.js'
import { renderTechTree } from './techTreeView.js'

const WINDOWS = [
  { id:'prod',   label:'Producție',      render: () => { renderProd(); renderQueues() } },
  { id:'fac',    label:'Facilități',     render: () => { renderFac(); renderQueues() } },
  { id:'res',    label:'Cercetare',      render: renderRes },
  { id:'yard',   label:'Șantier Naval',  render: () => { renderYard(); renderQueues() } },
  { id:'def',    label:'Apărare',        render: () => { renderDef(); renderQueues() } },
  { id:'fleet',  label:'Flotă',          render: renderFleet },
  { id:'attack', label:'Atac',           render: renderAttack },
  { id:'gal',    label:'Galaxie',        render: renderGalaxy },
  { id:'tech',   label:'Tech Tree',      render: renderTechTree },
  { id:'rep',    label:'Rapoarte',       render: renderReports },
]

export function showWin(id){
  WINDOWS.forEach(w => {
    const sec = byId('win-' + w.id)
    if(!sec) return

    if(w.id === id){
      sec.hidden = false
      w.render()

      // 👇 EXACT aici marcăm rapoartele ca citite
      if(w.id === 'rep'){
        S.unreadReports = 0
        save()
        updateReportBadge()
      }
    }else{
      sec.hidden = true
    }
  })
}

export function buildMenu(){
  const nav = byId('menu')
  if(!nav) return
  nav.innerHTML = ''

  WINDOWS.forEach((w, idx) => {
    const b = document.createElement('button')
    b.textContent = w.label
    b.dataset.winId = w.id
    if(idx === 0) b.classList.add('active')
    b.onclick = () => {
      nav.querySelectorAll('button').forEach(x => x.classList.remove('active'))
      b.classList.add('active')
      showWin(w.id)
    }
    nav.appendChild(b)
  })

  showWin(WINDOWS[0].id)
}
