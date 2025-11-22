// src/ui/hud.js
import { S, fmt } from '../core/state.js'
import { productionPerSec } from '../core/economy.js'

export function renderHUD(){
  const hud = document.getElementById('hud')
  if(!hud) return

  const p = productionPerSec()

  hud.innerHTML = `
    <div class="hud-item">
      ⛓️ Metal: <strong>${fmt(S.res.M)}</strong>
      <div class="hud-tooltip">+${fmt(p.prodM)}/s • Capacitate ${fmt(S.res.MCap)}</div>
    </div>

    <div class="hud-item">
      💎 Cristal: <strong>${fmt(S.res.C)}</strong>
      <div class="hud-tooltip">+${fmt(p.prodC)}/s • Capacitate ${fmt(S.res.CCap)}</div>
    </div>

    <div class="hud-item">
      💧 Deuteriu: <strong>${fmt(S.res.D)}</strong>
      <div class="hud-tooltip">+${fmt(p.prodD)}/s • Capacitate ${fmt(S.res.DCap)}</div>
    </div>

    <div class="hud-item">
      ⚡ Energie: <strong>${fmt(S.res.E)}</strong>
      <div class="hud-tooltip">Capacitate totală: ${fmt(S.res.ECap)}</div>
    </div>
  `
}
