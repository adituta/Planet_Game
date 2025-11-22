// src/core/reports.js
import { S, save } from './state.js'

export function pushReport(html){
  const t = new Date().toLocaleString('ro-RO')
  S.reports.unshift(`<div><span class="hint">${t}</span><div>${html}</div></div>`)
  S.unreadReports = (S.unreadReports || 0) + 1
  save()
}
