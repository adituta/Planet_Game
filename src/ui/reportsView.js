// src/ui/reportsView.js
import { S, save, fmt, resetState } from '../core/state.js'
import { byId } from '../core/utils.js'

// randare listă rapoarte
export function renderReports(){
  const el = byId('reportLog')
  if(!el) return

  if(!S.reports.length){
    el.innerHTML = '<div class="hint">Niciun raport încă.</div>'
  }else{
    el.innerHTML = S.reports
      .map(r => `<div class="sep"></div>${r}`)
      .join('')
  }

  updateReportBadge()
}

// butoane: export, import, reset
export function initReportControls(onReset){
  const btnExport = byId('btnExport')
  const btnReset  = byId('btnReset')
  const fileInput = byId('fileImport')

  if(btnExport){
    btnExport.onclick = () => {
      const blob = new Blob([JSON.stringify(S,null,2)],{type:'application/json'})
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'PlanetGame_save.json'
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  if(btnReset){
    btnReset.onclick = () => {
      if(!confirm('Sigur vrei să resetezi jocul?')) return
      resetState()
      save()
      onReset && onReset()
    }
  }

  if(fileInput){
    fileInput.addEventListener('change', e => {
      const f = e.target.files?.[0]
      if(!f) return
      const r = new FileReader()
      r.onload = () => {
        try {
          const data = JSON.parse(r.result)
          if(!data || !data.res || !data.prod) throw 0
          Object.assign(S, data)
          save()
          onReset && onReset()
        } catch {
          alert('Fișier invalid')
        }
      }
      r.readAsText(f)
    })
  }
}

// 👇 AICI e badge-ul pentru rapoarte noi
export function updateReportBadge(){
  const btn = document.querySelector('#menu button[data-win-id="rep"]')
  if(!btn) return

  let badge = btn.querySelector('.badge-new')

  if(S.unreadReports > 0){
    if(!badge){
      badge = document.createElement('span')
      badge.className = 'badge-new'
      badge.textContent = S.unreadReports
      btn.appendChild(badge)
    }
    badge.textContent = S.unreadReports
  }else{
    if(badge) badge.remove()
  }
}
