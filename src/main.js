// src/main.js
import { S, save } from './core/state.js'
import { storageCaps, tickEconomy } from './core/economy.js'
import { renderHUD } from './ui/hud.js'
import { processQueues } from './core/queues.js'
import { processMissions } from './core/fleet.js'
import { buildMenu } from './ui/nav.js'
import { updateReportBadge } from './ui/reportsView.js'


import {
  renderProd,
  renderFac,
  renderRes,
  renderYard,
  renderDef,
  renderQueues,
} from './ui/prodWindows.js'
import {
  renderReports,
  initReportControls,
} from './ui/reportsView.js'
import { renderMissions } from './ui/fleetView.js'
import { initGalaxyControls } from './ui/galaxyView.js'

function renderLoginBar(){
  const el = document.getElementById('loginBar')
  if(!el) return

  const name = (S.player && S.player.name) || 'Comandant'

  el.innerHTML = `
    <span class="badge">offline demo</span>
    <span style="margin-left:8px">Jucător: <b>${name}</b></span>
    <button id="btnChangeName" class="small" style="margin-left:8px">Schimbă numele</button>
  `

  const btn = document.getElementById('btnChangeName')
  if(btn){
    btn.onclick = () => {
      const nv = prompt('Nume jucător:', name)
      if(!nv) return
      if(!S.player){
        S.player = { home:{ g:1,s:1,p:1 } }
      }
      S.player.name = nv.slice(0, 20)
      save()
      renderLoginBar()
    }
  }
}



function renderAll(){
  renderHUD()
  renderProd()
  renderFac()
  renderRes()
  renderYard()
  renderDef()
  renderQueues()
  renderReports()
  renderMissions()
}

let last = Date.now()

function loop(){
  const t = Date.now()
  const dt = (t - last) / 1000
  last = t

  // economie + cozi + misiuni
  tickEconomy(dt)
  const changedQueues   = processQueues()
  const changedMissions = processMissions()

  // dacă s-a terminat ceva în cozi, refacem și panourile relevante
  if(changedQueues){
    renderProd()
    renderFac()
    renderRes()
    renderYard()
    renderDef()
  }

  // HUD + cozi + misiuni active se randă în fiecare tick
  renderHUD()
  renderQueues()
  renderMissions()

  if(changedQueues || changedMissions){
    renderReports()
  }

  save()
}



function boot(){
  storageCaps()
  renderLoginBar()

  // meniu + ferestre
  buildMenu()

  //actualizare notificari in rapoarte
  updateReportBadge()

  // butoane export / import / reset
  initReportControls(() => {
    storageCaps()
    renderAll()
  })

  // controale galaxie (prev/next/search)
  initGalaxyControls()

  // randare inițială
  renderAll()

  last = Date.now()
  setInterval(loop, 1000)
}

boot()
