// src/ui/techTreeView.js
import { PROD, FAC, RES, SHIPS, DEF } from '../core/config.js'
import { byId } from '../core/utils.js'
import { formatRequirements } from '../core/requirements.js'

function renderSection(title, catKey, data){
  const rows = Object.entries(data).map(([k, cfg]) => {
    const reqText = formatRequirements(catKey, k)
    return `<tr>
      <td>${cfg.name}</td>
      <td>${reqText}</td>
    </tr>`
  }).join('')

  return `
    <h4>${title}</h4>
    <table class="table">
      <tr><th>Element</th><th>Cerințe</th></tr>
      ${rows}
    </table>
    <div class="sep"></div>
  `
}

export function renderTechTree(){
  const el = byId('techTree')
  if(!el) return

  el.innerHTML =
    renderSection('Producție',  'prod', PROD) +
    renderSection('Facilități', 'fac',  FAC) +
    renderSection('Cercetare',  'res',  RES) +
    renderSection('Flotă',      'ship', SHIPS) +
    renderSection('Apărare',    'def',  DEF)
}
